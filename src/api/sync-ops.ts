/**
 * API sync for the operations screens: stores, orders, banners, coupons, users.
 * See listen.ts for how the listeners work.
 */
import { api, dataUrlToFile, uploadFile } from "./client";
import { maybeUpload, on, unsupported } from "./listen";
import { invalidateUsers, ORDER_STATUS_CODE, ROLE } from "./loaders";

import { addStore, deleteStore, editStore, fetchStores, toggleStoreStatus, updateStoreLogo } from "../modules/stores/storeSlice";
import { addOrder, deleteOrder, editOrder, fetchOrders, updateOrderStatus } from "../modules/orders/orderSlice";
import * as HB from "../modules/banners/homeBanners/homeBannersSlice";
import * as CB from "../modules/banners/categoryBanners/categoryBannersSlice";
import * as LB from "../modules/banners/locationBanners/locationBannersSlice";
import * as AC from "../modules/coupons/appCoupons/appCouponsSlice";
import * as SC from "../modules/coupons/storeCoupons/storeCouponsSlice";
import * as LC from "../modules/coupons/locationCoupons/locationCouponsSlice";
import * as CU from "../modules/users/customers/customersSlice";
import * as SA from "../modules/users/storeAdmins/storeAdminsSlice";
import * as DB from "../modules/users/deliveryBoys/deliveryBoysSlice";
import * as FO from "../modules/users/franchiseOwners/franchiseOwnersSlice";
import * as TM from "../modules/users/team/teamSlice";

// banner.status and user.status are ENUM(ACTIVE, DISABLED[, BLOCKED]); any other word is stored as "" (MySQL strict mode is off).
const activeInactive = (s?: string) => (s === "Inactive" ? "DISABLED" : "ACTIVE");
const yesNo = (s?: string) => (s === "Inactive" ? "NO" : "YES");

// ── Stores (Store/update, delete, imageUpload) ────────────────────────────
// Store/update resets store_type to NEAR_BY when it is not sent, so it is always sent.
const storeBody = (s: any) => ({
  id: s.id,
  name: s.name,
  storeType: s.category || "NEAR_BY",
  city: s.city,
  cName: s.contactName,
  phoneOne: s.contactNo,
  radius: s.radius ? String(s.radius) : undefined,
  status: yesNo(s.status),
  servingStatus: s.availableStatus === "Unavailable" ? "NO" : "YES",
});

on(addStore, async (s) => {
  const { result } = await api.post<any>("Store/update", { ...storeBody(s), id: undefined });
  await maybeUpload((id, f) => uploadFile("Store/imageUpload", f, { id }), String(result.id), s.logo);
}, { reload: fetchStores, done: "Store added" });

on(editStore, async (s) => {
  await api.post("Store/update", storeBody(s));
  await maybeUpload((id, f) => uploadFile("Store/imageUpload", f, { id }), String(s.id), s.logo);
}, { reload: fetchStores, done: "Store saved", reloadOnSuccess: false });

on(toggleStoreStatus, async (id, a) => {
  const s = a.getState().stores.stores.find((x: any) => x.id === id);
  if (s) await api.post("Store/update", storeBody(s));
}, { reload: fetchStores, done: "Store status updated", reloadOnSuccess: false });

on(updateStoreLogo, async ({ storeId, logoUrl }) => {
  const file = dataUrlToFile(logoUrl, storeId);
  if (file) await uploadFile("Store/imageUpload", file, { id: storeId });
}, { reload: fetchStores, done: "Logo updated", reloadOnSuccess: false });

// Store/delete deactivates the store (status NO); the row stays.
on(deleteStore, (id) => api.delete("Store/delete", { id }), { reload: fetchStores, done: "Store deactivated" });

// ── Orders (Order/updateOrder) ────────────────────────────────────────────
on(updateOrderStatus, async ({ id, status }, a) => {
  const order = a.getState().orders.orders.find((o: any) => o.id === id);
  const s = ORDER_STATUS_CODE[status];
  if (!s) throw new Error(`Unknown status ${status}`);
  await api.post("Order/updateOrder", {
    orderId: id,
    userId: order?.userId ?? "",
    dbId: "",
    updatedBy: a.getState().auth.profile?.id ?? "",
    status: s.code,
    statusText: s.text,
    notes: "",
  });
}, { reload: fetchOrders, done: "Order status updated", reloadOnSuccess: false });

unsupported(addOrder, fetchOrders, "Orders are placed from the apps; the admin panel cannot create them.");
unsupported(editOrder, fetchOrders, "Only the order status can be changed from the admin panel.");
unsupported(deleteOrder, fetchOrders, "Orders cannot be deleted; cancel the order instead.");

// ── Banners (banner.type HOME / CATEGORY / LOCATION) ──────────────────────
function banners(
  type: "HOME" | "CATEGORY" | "LOCATION",
  slice: any,
  names: { add: string; edit: string; del: string; dup: string; toggle: string; image: string; fetch: string },
  stateKey: string,
  extra: (b: any) => { option?: string; optionValue?: string; latitude?: string; longitude?: string; radius?: string },
) {
  const reload = slice[names.fetch];
  const find = (a: any, id: string) => a.getState()[stateKey].banners.find((b: any) => b.id === id);

  on(slice[names.add], async (b: any) => {
    const file = b.bannerImage ? dataUrlToFile(b.bannerImage, "banner") : null;
    if (!file) throw new Error("Choose a banner image first.");
    const form = new FormData();
    form.append("name", b.bannerName ?? "");
    form.append("type", type);
    for (const [k, v] of Object.entries(extra(b))) if (v !== undefined && v !== "") form.append(k, String(v));
    form.append("file", file);
    await api.upload("Banner/createBanner", form);
  }, { reload, done: "Banner added" });

  on(slice[names.edit], async (b: any) => {
    await api.post("Banner/update", { id: b.id, name: b.bannerName, status: activeInactive(b.status) });
    const file = b.bannerImage ? dataUrlToFile(b.bannerImage, b.id) : null;
    if (file) await uploadFile("Banner/imageUpload", file, { id: b.id, name: b.bannerName });
  }, { reload, done: "Banner saved", reloadOnSuccess: false });

  on(slice[names.del], (id: string) => api.delete("Banner/delete", { id }), { reload, done: "Banner deleted", reloadOnSuccess: false });

  on(slice[names.toggle], async (id: string, a) => {
    const b = find(a, id);
    await api.post("Banner/update", { id, status: activeInactive(b?.status) });
  }, { reload, done: "Banner status updated", reloadOnSuccess: false });

  on(slice[names.image], async ({ bannerId, imageUrl }: any, a) => {
    const file = dataUrlToFile(imageUrl, bannerId);
    if (file) await uploadFile("Banner/imageUpload", file, { id: bannerId, name: find(a, bannerId)?.bannerName ?? "" });
  }, { reload, done: "Image updated", reloadOnSuccess: false });

  unsupported(slice[names.dup], reload, "Duplicating needs the image file; add a new banner instead.");
}

banners("HOME", HB, { add: "addBanner", edit: "editBanner", del: "deleteBanner", dup: "duplicateBanner", toggle: "toggleBannerStatus", image: "updateBannerImage", fetch: "fetchHomeBanners" }, "homeBanners",
  (b) => ({ option: b.bannerType || "Tags", optionValue: (b.tags ?? [])[0] ?? "" }));
banners("CATEGORY", CB, { add: "addCategoryBanner", edit: "editCategoryBanner", del: "deleteCategoryBanner", dup: "duplicateCategoryBanner", toggle: "toggleCategoryBannerStatus", image: "updateCategoryBannerImage", fetch: "fetchCategoryBanners" }, "categoryBanners",
  (b) => ({ option: b.categoryName, optionValue: b.selectedStore }));
banners("LOCATION", LB, { add: "addLocationBanner", edit: "editLocationBanner", del: "deleteLocationBanner", dup: "duplicateLocationBanner", toggle: "toggleLocationBannerStatus", image: "updateLocationBannerImage", fetch: "fetchLocationBanners" }, "locationBanners",
  (b) => ({ option: b.areaName || b.city, latitude: b.latitude, longitude: b.longitude, radius: b.radius }));

// ── Coupons (PromoCode/update, delete, imageUpload) ───────────────────────
function couponBody(c: any, type: string) {
  const [startDate, endDate] = String(c.validity ?? "").split(/\s*(?:→|to|-)\s*(?=\d{4})/);
  const isDate = (d?: string) => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d.trim());
  return {
    id: c.id,
    type,
    name: c.name || c.couponCode,
    code: c.couponCode,
    offerPercentage: c.couponPercentage ? String(c.couponPercentage) : undefined,
    startDate: isDate(startDate) ? startDate.trim() : undefined,
    endDate: isDate(endDate) ? endDate.trim() : undefined,
    storeId: c.storeId || undefined,
  };
}

function coupons(type: "ALL" | "STORE" | "LOCATION", slice: any, p: string, stateKey: string) {
  const reload = slice[`fetch${p}Coupons`];
  on(slice[`add${p}Coupon`], async (c: any) => {
    const { result } = await api.post<any>("PromoCode/update", { ...couponBody(c, type), id: undefined });
    await maybeUpload((id, f) => uploadFile("PromoCode/imageUpload", f, { id }), String(result.id), c.couponImage);
  }, { reload, done: "Coupon added" });
  on(slice[`edit${p}Coupon`], async (c: any) => {
    await api.post("PromoCode/update", couponBody(c, type));
    await maybeUpload((id, f) => uploadFile("PromoCode/imageUpload", f, { id }), String(c.id), c.couponImage);
  }, { reload, done: "Coupon saved", reloadOnSuccess: false });
  on(slice[`delete${p}Coupon`], (id: string) => api.delete("PromoCode/delete", { id }), { reload, done: "Coupon deleted", reloadOnSuccess: false });
  on(slice[`duplicate${p}Coupon`], async (id: string, a) => {
    const c = a.getState()[stateKey].coupons.find((x: any) => x.id === id);
    if (!c) return;
    await api.post("PromoCode/update", { ...couponBody(c, type), id: undefined, code: `${c.couponCode}-COPY`, name: `${c.name || c.couponCode} (copy)` });
  }, { reload, done: "Coupon duplicated" });
  on(slice[`update${p}CouponImage`], async ({ couponId, imageUrl }: any) => {
    const file = dataUrlToFile(imageUrl, couponId);
    if (file) await uploadFile("PromoCode/imageUpload", file, { id: couponId });
  }, { reload, done: "Image updated", reloadOnSuccess: false });
}

coupons("ALL", AC, "App", "appCoupons");
coupons("STORE", SC, "Store", "storeCoupons");
coupons("LOCATION", LC, "Location", "locationCoupons");

// ── Users (User/addUser, User/update [PUT], User/delete [GET]) ────────────
function users(
  slice: any,
  names: { add: string; edit: string; del: string; toggle: string; fetch: string },
  stateKey: string,
  listKey: string,
  roleId: string | ((u: any) => string),
  toBody: (u: any) => Record<string, unknown>,
) {
  const reload = slice[names.fetch];
  const role = (u: any) => (typeof roleId === "function" ? roleId(u) : roleId);
  on(slice[names.add], async (u: any) => {
    invalidateUsers();
    await api.post("User/addUser", { ...toBody(u), role_id: role(u), password: u.password || undefined });
  }, { reload, done: "User added" });
  on(slice[names.edit], async (u: any) => {
    invalidateUsers();
    await api.put("User/update", { id: u.id, ...toBody(u), status: activeInactive(u.status ?? u.accountStatus) });
  }, { reload, done: "User saved", reloadOnSuccess: false });
  on(slice[names.del], async (id: string) => {
    invalidateUsers();
    await api.get("User/delete", { id });
  }, { reload, done: "User deleted", reloadOnSuccess: false });
  on(slice[names.toggle], async (id: string, a) => {
    invalidateUsers();
    const u = a.getState()[stateKey][listKey].find((x: any) => x.id === id);
    await api.put("User/update", { id, status: activeInactive(u?.status ?? u?.accountStatus) });
  }, { reload, done: "Status updated", reloadOnSuccess: false });
}

users(CU, { add: "addCustomer", edit: "editCustomer", del: "deleteCustomer", toggle: "toggleStatus", fetch: "fetchCustomers" }, "customers", "customers", ROLE.CUSTOMER,
  (u) => ({ name: u.name, phone: u.phone, city: u.city }));
users(SA, { add: "addStoreAdmin", edit: "editStoreAdmin", del: "deleteStoreAdmin", toggle: "toggleStatus", fetch: "fetchStoreAdmins" }, "storeAdmins", "admins", ROLE.STORE_ADMIN,
  (u) => ({ name: u.name, phone: u.contactNo, city: u.city }));
users(DB, { add: "addDeliveryBoy", edit: "editDeliveryBoy", del: "deleteDeliveryBoy", toggle: "toggleStatus", fetch: "fetchDeliveryBoys" }, "deliveryBoys", "deliveryBoys", ROLE.DELIVERY_BOY,
  (u) => ({ name: u.name, phone: u.contactNo, city: u.location }));
users(FO, { add: "addFranchiseOwner", edit: "editFranchiseOwner", del: "deleteFranchiseOwner", toggle: "toggleStatus", fetch: "fetchFranchiseOwners" }, "franchiseOwners", "owners", ROLE.FRANCHISE,
  (u) => ({ name: u.userName, phone: u.contactNo, city: u.location, radius: u.radius ? String(u.radius) : undefined, foShare: u.percentage ? String(u.percentage) : undefined }));
users(TM, { add: "addTeamMember", edit: "editTeamMember", del: "deleteTeamMember", toggle: "toggleStatus", fetch: "fetchTeamMembers" }, "team", "members",
  (u) => (ROLE as Record<string, string>)[u.role] ?? ROLE.CMS_EMPLOYEE,
  (u) => ({ name: u.name, phone: u.contactNo, email: u.email, roleId: (ROLE as Record<string, string>)[u.role] }));

unsupported(DB.toggleAvailability, DB.fetchDeliveryBoys, "Availability is set by the delivery boy in the app.");

// ── Master store (prices of MASTER_STORE_ID; ProductPrice/update, delete) ──
import * as MS from "../modules/masterStore/productsSlice";
import { priceBody } from "./loaders";

const msReload = MS.fetchProducts;
const msProduct = (a: any, productId: string) => a.getState().masterProducts.products.find((p: any) => p.id === productId);

on(MS.addPricing, ({ productId, pricing }: any) => api.post("ProductPrice/update", priceBody(productId, pricing)), { reload: msReload, done: "Price added" });
on(MS.updatePricing, ({ productId, pricing }: any) => api.post("ProductPrice/update", priceBody(productId, pricing)), { reload: msReload, done: "Price saved", reloadOnSuccess: false });
on(MS.deletePricing, ({ pricingId }: any) => api.delete("ProductPrice/delete", { id: pricingId }), { reload: msReload, done: "Price deleted", reloadOnSuccess: false });
on(MS.togglePricingStatus, async ({ productId, pricingId }: any, a) => {
  const price = msProduct(a, productId)?.pricings.find((p: any) => p.id === pricingId);
  await api.post("ProductPrice/update", { id: pricingId, status: price?.status ? "YES" : "NO" });
}, { reload: msReload, done: "Price status updated", reloadOnSuccess: false });

/** Turning a product off or on in the master store sets all its price rows. */
on(MS.toggleProductStatus, async (productId: string, a) => {
  const p = msProduct(a, productId);
  const status = p?.status === "active" ? "YES" : "NO";
  for (const price of p?.pricings ?? []) await api.post("ProductPrice/update", { id: price.id, status });
}, { reload: msReload, done: "Product status updated", reloadOnSuccess: false });

/** Removing a product from the master store deletes its price rows there (the product itself stays). */
on(MS.deleteProduct, async (productId: string) => {
  const rows = await api.get<any[]>("ProductPrice/list", { productId, storeId: priceBody("", {}).storeId });
  for (const r of rows.result ?? []) await api.delete("ProductPrice/delete", { id: r.id });
}, { reload: msReload, done: "Removed from the master store" });

/** Name, category and nutrition are master-catalogue fields (Product/update sends all eight nutrition values). */
on(MS.editProduct, async (p: any) => {
  const g = (v: unknown) => Number(v) || 0;
  const kcal = g(p.fat) * 9 + g(p.carb) * 4 + g(p.protein) * 4;
  const pct = (part: number) => (kcal > 0 ? String(Math.round((part / kcal) * 1000) / 10) : "0");
  await api.post("Product/update", {
    id: p.id,
    name: p.name,
    cal_grm: String(p.calories ?? 0), cal_percent: "0",
    fat_grm: String(p.fat ?? 0), fat_percent: pct(g(p.fat) * 9),
    carbs_grm: String(p.carb ?? 0), carbs_percent: pct(g(p.carb) * 4),
    protein_grm: String(p.protein ?? 0), protein_percent: pct(g(p.protein) * 4),
  });
  const photo = p.image ? dataUrlToFile(p.image, p.id) : null;
  if (photo) await uploadFile("Product/imageUpload", photo, { id: p.id });
  const label = p.nxImage ? dataUrlToFile(p.nxImage, `${p.id}-label`) : null;
  if (label) await uploadFile("Product/imageNxUpload", label, { id: p.id });
}, { reload: msReload, done: "Product saved", reloadOnSuccess: false });

unsupported(MS.addProduct, msReload, "Create the product under CMS → Products first, then add its master-store prices here.");
unsupported(MS.updateStock, msReload, "Stock is not tracked by the API.");
