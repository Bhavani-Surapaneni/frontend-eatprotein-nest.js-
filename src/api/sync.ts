/**
 * Sends the screens' existing local actions to the API.
 *
 * The panel's components dispatch plain reducer actions (addBrand, editUOM, …)
 * that update Redux immediately. The listeners below then make the matching
 * API call. On success the list is reloaded (so new rows get their real id);
 * on failure the error is shown and the list is reloaded, which undoes the
 * local change.
 */
import { maybeUpload, on, syncMiddleware } from "./listen";
import "./sync-ops"; // stores, orders, banners, coupons, users
import { Brands, Tags, Uoms } from "./catalog";
import { api, dataUrlToFile, uploadFile } from "./client";
import { yesNo } from "./mappers";

import { addBrand, deleteBrand, editBrand, fetchBrands, updateBrand } from "../modules/shop/brands/brandsSlice";
import { addUOM, deleteUOM, editUOM, fetchUoms, toggleUOMStatus } from "../modules/shop/uom/uomSlice";
import { addTag, deleteTag, editTag, fetchTags, toggleTagStatus } from "../modules/shop/tags/tagsSlice";
import {
  addStoreTag,
  deleteStoreTag,
  editStoreTag,
  fetchStoreTags,
  toggleStoreTagStatus,
} from "../modules/shop/storeTags/storeTagsSlice";
import { addShopProduct, deleteShopProduct, editShopProduct, fetchProducts, type ShopProduct } from "../modules/shop/shopSlice";

export { syncMiddleware };

// ── Brands ────────────────────────────────────────────────────────────────
on(addBrand, async (b) => {
  const id = await Brands.save({ name: b.name, status: yesNo(b.status) });
  await maybeUpload(Brands.uploadImage, id, b.logo);
}, { reload: fetchBrands, done: "Brand added" });

for (const ac of [updateBrand, editBrand]) {
  on(ac, async (b) => {
    await Brands.save({ id: b.id, name: b.name, status: yesNo(b.status) });
    await maybeUpload(Brands.uploadImage, String(b.id), b.logo);
  }, { reload: fetchBrands, done: "Brand saved" });
}

on(deleteBrand, (id) => Brands.remove(String(id)), { reload: fetchBrands, done: "Brand deleted", reloadOnSuccess: false });

// ── Units of measure (the API stores only the name) ──────────────────────
on(addUOM, (u) => Uoms.save({ name: u.name }), { reload: fetchUoms, done: "Unit added" });
on(editUOM, (u) => Uoms.save({ id: u.id, name: u.name }), { reload: fetchUoms, done: "Unit saved" });
on(deleteUOM, (id) => Uoms.remove(String(id)), { reload: fetchUoms, done: "Unit deleted", reloadOnSuccess: false });
on(toggleUOMStatus, async () => {
  throw new Error("Units have no status in the API; nothing was changed.");
}, { reload: fetchUoms });

// ── Product tags ──────────────────────────────────────────────────────────
on(addTag, (t) => Tags.save({ name: t.name, type: "PRODUCT", status: yesNo(t.status) }), { reload: fetchTags, done: "Tag added" });
on(editTag, (t) => Tags.save({ id: t.id, name: t.name, status: yesNo(t.status) }), { reload: fetchTags, done: "Tag saved" });
on(deleteTag, (id) => Tags.remove(id), { reload: fetchTags, done: "Tag deleted", reloadOnSuccess: false });
on(toggleTagStatus, (id, api) => {
  const tag = api.getState().tags.tags.find((t: any) => t.id === id);
  return Tags.save({ id, status: yesNo(tag?.status) });
}, { reload: fetchTags, done: "Status updated", reloadOnSuccess: false });

// ── Store tags ────────────────────────────────────────────────────────────
on(addStoreTag, (t) => Tags.save({ name: t.name, type: "STORE", status: yesNo(t.status) }), { reload: fetchStoreTags, done: "Store tag added" });
on(editStoreTag, (t) => Tags.save({ id: t.id, name: t.name, status: yesNo(t.status) }), { reload: fetchStoreTags, done: "Store tag saved" });
on(deleteStoreTag, (id) => Tags.remove(id), { reload: fetchStoreTags, done: "Store tag deleted", reloadOnSuccess: false });
on(toggleStoreTagStatus, (id, api) => {
  const tag = api.getState().storeTags.storeTags.find((t: any) => t.id === id);
  return Tags.save({ id, status: yesNo(tag?.status) });
}, { reload: fetchStoreTags, done: "Status updated", reloadOnSuccess: false });

// ── Master products (Product/update, imageUpload, imageNxUpload, delete) ──
/**
 * Product/update resets every nutrition field it is not sent to "0", so all
 * eight are sent. The percentages are each macro's share of the calories from
 * fat (9 kcal/g), carbs and protein (4 kcal/g), as the existing data has them.
 */
function productBody(p: ShopProduct, state: any) {
  const tax = state.shop.taxonomy;
  const cat = tax.categories.find((c: any) => c.name === p.category);
  const sub = tax.subCategories.find((s: any) => s.name === p.subCategory && (!cat || s.categoryId === cat.id));
  const g = (v: string) => Number(v) || 0;
  const fat = g(p.nutrition.fat), carbs = g(p.nutrition.carb), protein = g(p.nutrition.protein);
  const kcal = fat * 9 + carbs * 4 + protein * 4;
  const pct = (part: number) => (kcal > 0 ? (Math.round((part / kcal) * 1000) / 10).toString() : "0");
  return {
    name: p.name,
    description: p.description,
    categoryId: cat?.id ?? p.categoryId,
    subCategoryId: sub?.id ?? p.subCategoryId,
    cal_grm: p.nutrition.calories || "0",
    cal_percent: "0",
    fat_grm: p.nutrition.fat || "0",
    fat_percent: pct(fat * 9),
    carbs_grm: p.nutrition.carb || "0",
    carbs_percent: pct(carbs * 4),
    protein_grm: p.nutrition.protein || "0",
    protein_percent: pct(protein * 4),
  };
}

async function productImages(id: string, p: ShopProduct) {
  const photo = p.image ? dataUrlToFile(p.image, id) : null;
  if (photo) await uploadFile("Product/imageUpload", photo, { id });
  const label = p.nutrition.image ? dataUrlToFile(p.nutrition.image, `${id}-label`) : null;
  if (label) await uploadFile("Product/imageNxUpload", label, { id });
}

on(addShopProduct, async (p, a) => {
  const { result } = await api.post<any>("Product/update", productBody(p, a.getState()));
  await productImages(String(result.id), p);
}, { reload: fetchProducts, done: "Product added" });

on(editShopProduct, async (p, a) => {
  await api.post("Product/update", { id: p.id, ...productBody(p, a.getState()) });
  await productImages(String(p.id), p);
}, { reload: fetchProducts, done: "Product saved", reloadOnSuccess: false });

on(deleteShopProduct, (id) => api.delete("Product/delete", { id }), { reload: fetchProducts, done: "Product deleted", reloadOnSuccess: false });
