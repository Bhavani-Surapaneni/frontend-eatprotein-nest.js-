/**
 * Loaders for the panel's list screens: each calls the API and returns rows in
 * the shape the screen was built with. Fields the API has no data for get
 * neutral values ("" / 0).
 */
import { Row } from "./catalog";
import { api, dateOnly, imageUrl, isOn, list } from "./client";
import { statusOf } from "./mappers";

const n = (v: unknown) => Number(v) || 0;
const sno = <T,>(rows: T[]) => rows.map((r, i) => ({ ...r, sno: i + 1 }));

// ── Stores ────────────────────────────────────────────────────────────────
export async function loadStores() {
  const rows = await list<Row>(api.get("Store/list"));
  return rows.map((r) => ({
    id: String(r.id),
    storeId: n(r.id),
    category: r.store_type ?? "",
    name: r.name ?? "",
    logo: imageUrl(r.image_path),
    areaName: r.location_name ?? "",
    city: r.city ?? "",
    district: "",
    state: "",
    contactName: r.contact_name ?? "",
    contactNo: r.contact_one ?? "",
    fieldOfficer: "",
    radius: n(r.radius),
    rating: n(r.avg_rating),
    status: statusOf(r.status),
    availableStatus: isOn(r.serving_status) ? ("Available" as const) : ("Unavailable" as const),
    created: dateOnly(r.created_at),
  }));
}

// ── Orders ────────────────────────────────────────────────────────────────
/** order_status codes (as the old admin showed them) → the screen's statuses. */
export const ORDER_STATUS: Record<string, "Pending" | "Processing" | "Picked Up" | "Delivered" | "Cancelled"> = {
  "0": "Pending",
  "1": "Processing",
  "2": "Processing",
  "3": "Picked Up",
  "4": "Delivered",
  "5": "Delivered",
  "6": "Cancelled",
  "7": "Cancelled",
};
/** Screen status → order_status code sent to Order/updateOrder. */
export const ORDER_STATUS_CODE: Record<string, { code: string; text: string }> = {
  Pending: { code: "0", text: "Order Pending" },
  Processing: { code: "1", text: "Order Accepted" },
  "Picked Up": { code: "3", text: "Order Picked Up" },
  Delivered: { code: "4", text: "Order Delivered" },
  Cancelled: { code: "6", text: "Order Cancelled" },
};

export async function loadOrders() {
  const rows = await list<Row>(api.get("Order/list"));
  return rows.map((r) => ({
    id: String(r.id),
    orderId: `#${r.id}`,
    branch: r.storeName ?? "",
    dateTime: r.created_at ?? "",
    orderAmount: n(r.total_roundoff),
    customerName: r.customerName ?? "",
    deliveryAddress: [r.address, r.deliveryLocation].filter(Boolean).join(", "),
    coupon: r.coupon_code ?? "",
    status: ORDER_STATUS[String(r.order_status)] ?? "Pending",
    paymentMode: r.payment_type ?? "",
    paymentStatus: r.payment_type === "COD" && String(r.order_status) !== "4" ? ("Pending" as const) : ("Paid" as const),
    items: n(r.total_items),
    orderItems: [] as any[],
    userId: String(r.user_id ?? ""),
    // Bill: total_roundoff = item_total + total_tax + delivery_charge - coupon_amount
    itemsCost: n(r.item_total),
    tax: n(r.total_tax),
    deliveryCharge: n(r.delivery_charge),
    couponAmount: n(r.coupon_amount),
  }));
}

/** Order/orderInfo → the extra detail fields of an order. */
export async function loadOrderDetail(orderId: string) {
  const { result } = await api.get<any>("Order/orderInfo", { orderId });
  const items: any[] = [];
  let deliveryBoyName = "";
  let deliveryBoyPhone = "";
  for (const s of result?.storeItems ?? []) {
    deliveryBoyName ||= s.store?.dbName ?? "";
    deliveryBoyPhone ||= s.store?.dbPhone ?? "";
    for (const it of s.items ?? []) {
      items.push({
        id: String(it.id),
        name: it.name ?? "",
        quantity: n(it.quantity),
        unit: it.measure ?? "",
        price: n(it.item_total || it.price),
      });
    }
  }
  return {
    orderItems: items,
    customerPhone: result?.info?.phone ?? "",
    deliveryBoyName,
    deliveryBoyPhone,
    deliveryAddress: [result?.address?.address, result?.address?.landmark].filter(Boolean).join(", "),
  };
}

// ── Banners (banner.type HOME / CATEGORY / LOCATION) ──────────────────────
const bannerRows = (type: string) => list<Row>(api.get("Banner/list", { type }));

export async function loadHomeBanners() {
  return sno(
    (await bannerRows("HOME")).map((r) => ({
      id: String(r.id),
      bannerType: r.option_key ?? "",
      tags: r.tagName ? [r.tagName] : [],
      bannerName: r.name ?? "",
      bannerImage: imageUrl(r.image_path),
      status: statusOf(r.status),
      createdAt: r.created_at ?? "",
      updatedAt: r.updated_at ?? "",
    })),
  );
}

export async function loadCategoryBanners() {
  return sno(
    (await bannerRows("CATEGORY")).map((r) => ({
      id: String(r.id),
      bannerType: "CATEGORY",
      selectedStore: r.storeName ?? r.option_value ?? "",
      bannerName: r.name ?? "",
      categoryName: String(r.option_key ?? "").trim(),
      bannerImage: imageUrl(r.image_path),
      status: statusOf(r.status),
      createdAt: r.created_at ?? "",
      updatedAt: r.updated_at ?? "",
    })),
  );
}

export async function loadLocationBanners() {
  return sno(
    (await bannerRows("LOCATION")).map((r) => ({
      id: String(r.id),
      areaName: String(r.option_key ?? "").trim(),
      city: String(r.option_key ?? "").trim(),
      bannerName: r.name ?? "",
      bannerImage: imageUrl(r.image_path),
      status: statusOf(r.status),
      createdAt: r.created_at ?? "",
      updatedAt: r.updated_at ?? "",
      latitude: r.latitude,
      longitude: r.longitude,
      radius: r.radius,
    })),
  );
}

// ── Coupons (promocode.type ALL / STORE / LOCATION) ───────────────────────
function couponStatus(r: Row): "Active" | "Inactive" | "In Progress" | "Expired" {
  const today = new Date().toISOString().slice(0, 10);
  if (r.end_date && !String(r.end_date).startsWith("0000") && r.end_date < today) return "Expired";
  if (r.start_date && r.start_date > today) return "Inactive";
  return "Active";
}

export async function loadCoupons(type: "ALL" | "STORE" | "LOCATION") {
  const rows = await list<Row>(api.get("PromoCode/list", { type }));
  return sno(
    rows.map((r) => ({
      id: String(r.id),
      date: dateOnly(r.created_at),
      couponCode: r.code ?? "",
      couponPercentage: n(r.offer_percentage),
      couponImage: imageUrl(r.image_path),
      validity: [r.start_date, r.end_date].filter((d) => d && !String(d).startsWith("0000")).join(" → "),
      status: couponStatus(r),
      totalOrders: n(r.used_count),
      createdAt: r.created_at ?? "",
      updatedAt: r.updated_at ?? "",
      name: r.name ?? "",
      storeId: String(r.store_id ?? ""),
      maxLimit: r.max_limit,
      minOrderValue: r.min_order_value,
      startDate: r.start_date,
      endDate: r.end_date,
    })),
  );
}

// ── Users (User/listUsers, one call, split by role) ───────────────────────
export const ROLE = {
  SUPER_ADMIN: "1",
  ADMIN: "2",
  MARKETING_EXECUTIVE: "3",
  STORE: "4",
  CUSTOMER: "5",
  CUSTOMER_SUPPORT: "6",
  DELIVERY_BOY: "7",
  STORE_ADMIN: "8",
  FRANCHISE: "9",
  CMS_EMPLOYEE: "10",
  ACCOUNTENT: "11",
  NUTRITION_EXPERT: "12",
} as const;

let usersCache: { at: number; rows: Row[] } | null = null;
/** All users; cached for 5 s so the five user screens share one call. */
export async function loadUsers(force = false): Promise<Row[]> {
  if (!force && usersCache && Date.now() - usersCache.at < 5000) return usersCache.rows;
  const rows = await list<Row>(api.get("User/listUsers"));
  usersCache = { at: Date.now(), rows };
  return rows;
}
export const invalidateUsers = () => {
  usersCache = null;
};

const byRole = async (...roles: string[]) => (await loadUsers()).filter((u) => roles.includes(String(u.role_id)));
const userBase = (u: Row) => ({
  id: String(u.id),
  createdAt: u.created_date ?? "",
  updatedAt: u.created_date ?? "",
  status: statusOf(u.status),
});

export async function loadCustomers() {
  return sno(
    (await byRole(ROLE.CUSTOMER)).map((u) => ({
      ...userBase(u),
      name: u.name ?? "",
      area: u.city ?? "",
      city: u.city ?? "",
      phone: u.phone ?? "",
      type: u.referralcode ? ("Referral" as const) : ("Direct" as const),
      device: (["WEB", "ANDROID", "IOS"].includes(String(u.os_type).toUpperCase()) ? String(u.os_type).toUpperCase() : "ANDROID") as
        | "WEB"
        | "ANDROID"
        | "IOS",
      created: u.created_date ?? "",
    })),
  );
}

export async function loadStoreAdmins() {
  return sno(
    (await byRole(ROLE.STORE, ROLE.STORE_ADMIN)).map((u) => ({
      ...userBase(u),
      name: u.name ?? "",
      contactNo: u.phone ?? "",
      storeName: u.orgName && u.orgName !== "N/A" ? u.orgName : "",
      city: u.city ?? "",
    })),
  );
}

export async function loadDeliveryBoys() {
  return sno(
    (await byRole(ROLE.DELIVERY_BOY)).map((u) => ({
      ...userBase(u),
      userId: String(u.id),
      name: u.name ?? "",
      contactNo: u.phone ?? "",
      franchiseOwner: u.franchiseOwner ?? "",
      location: u.city ?? "",
      available: u.db_status === "AVAILABLE",
      accountStatus: statusOf(u.status),
    })),
  );
}

export async function loadFranchiseOwners() {
  return sno(
    (await byRole(ROLE.FRANCHISE)).map((u) => ({
      ...userBase(u),
      profileImage: imageUrl(u.image_path),
      userName: u.name ?? "",
      contactNo: u.phone ?? "",
      location: u.city ?? "",
      radius: n(u.radius),
      percentage: n(u.fo_share),
    })),
  );
}

const TEAM_ROLES = [ROLE.SUPER_ADMIN, ROLE.ADMIN, ROLE.MARKETING_EXECUTIVE, ROLE.CUSTOMER_SUPPORT, ROLE.CMS_EMPLOYEE, ROLE.ACCOUNTENT, ROLE.NUTRITION_EXPERT];
export async function loadTeam() {
  return sno(
    (await byRole(...TEAM_ROLES)).map((u) => ({
      ...userBase(u),
      name: u.name ?? "",
      contactNo: u.phone ?? "",
      email: u.email ?? "",
      role: (u.roleName ?? "") as any,
      roleId: String(u.role_id),
    })),
  );
}

// ── Payments & settlements (Payments/* reports) ───────────────────────────
// The reports are per store/day, per delivery boy/week and per order (FO);
// settlement ids and dates are not part of them, so those show as pending.
const money = (v: unknown) => Math.round((Number(v) || 0) * 100) / 100;
const report = (path: string, query?: Record<string, string>) => list<Row>(api.get(path, query));

/** Payments overview: Payments/adminPaymentList (per store and day). */
export async function loadPaymentsOverview() {
  return (await report("Payments/adminPaymentList")).map((r, i) => ({
    id: i + 1,
    date: r.duration ?? "",
    storeName: r.storeName ?? "",
    totalOrders: n(r.ordersCount),
    totalAmount: money(r.orderPayment),
    storeAmount: money(r.storePayment),
    dBoyAmount: money(r.dbCharges),
    foAmount: money(r.foPayment),
    appAmount: money(r.appPayment),
  }));
}

/** Store payments: Payments/list?type=store (per store and day). */
export async function loadStorePayments() {
  return (await report("Payments/list", { type: "store" })).map((r, i) => ({
    sno: i + 1,
    date: r.dated ?? r.duration ?? "",
    storeName: r.storeName ?? "",
    totalOrders: n(r.ordersCount),
    storeAmount: money(r.storePayment),
    taxAmount: money(r.tax),
    totalAmount: money(r.orderPayment),
    transactionDate: "",
    transactionId: "",
    status: "Pending" as const,
    storeId: String(r.storeId ?? ""),
  }));
}

/** Franchise payments: Payments/list?type=fo (per order), summed per FO and month. */
export async function loadFranchisePayments() {
  const rows = await report("Payments/list", { type: "fo" });
  const byKey = new Map<string, any>();
  for (const r of rows) {
    const key = `${r.foName ?? ""}|${r.duration ?? ""}`;
    const cur = byKey.get(key) ?? { month: r.duration ?? "", area: "", foName: r.foName ?? "—", foAmount: 0 };
    cur.foAmount = money(cur.foAmount + money(r.foPayment));
    byKey.set(key, cur);
  }
  return [...byKey.values()].map((p, i) => ({
    sno: i + 1,
    ...p,
    pendingAmount: p.foAmount,
    settledAmount: 0,
    transactionDate: "",
    transactionId: "",
    status: "Pending" as const,
  }));
}

/** Delivery-boy payments: Payments/list?type=db (per delivery boy and week). */
export async function loadDeliveryBoyPayments() {
  return (await report("Payments/list", { type: "db" })).map((r, i) => ({
    sno: i + 1,
    location: r.duration ?? "",
    franchiseOwner: r.storeName ?? "",
    name: r.dbName ?? "",
    fo: String(money(r.foPayment)),
    db: String(money(r.dbCharges)),
  }));
}

export async function loadStoreSettlements() {
  return sno(
    (await report("Payments/list", { type: "store" })).map((r, i) => ({
      id: String(i + 1),
      date: r.dated ?? "",
      storeName: r.storeName ?? "",
      totalOrders: n(r.ordersCount),
      storeAmount: money(r.storePayment),
      tax: money(r.tax),
      totalAmount: money(r.orderPayment),
      settlementDate: "",
      settlementId: "",
      paymentType: "COD" as const,
      status: "Pending" as const,
      createdAt: r.dated ?? "",
      updatedAt: r.dated ?? "",
      storeId: String(r.storeId ?? ""),
    })),
  );
}

export async function loadDbSettlements() {
  return sno(
    (await report("Payments/list", { type: "db" })).map((r, i) => ({
      id: String(i + 1),
      date: `${r.FirstDayOfWeek ?? ""} – ${r.LastDayOfWeek ?? ""}`,
      dbId: "",
      dbName: r.dbName ?? "",
      totalOrders: n(r.ordersCount),
      totalAmount: money(r.orderPayment),
      dbAmount: money(r.dbCharges),
      settlementDate: "",
      settlementId: "",
      status: "COD" as const,
      createdAt: r.dated ?? "",
      updatedAt: r.dated ?? "",
    })),
  );
}

export async function loadFoSettlements() {
  const rows = await report("Payments/foPaymentlist");
  return sno(
    rows.map((r, i) => ({
      id: String(i + 1),
      date: r.duration ?? "",
      foName: r.foName ?? "—",
      totalStores: 1,
      totalAmount: money(r.orderPayment),
      totalBalAppAmount: money(r.appPayment),
      totalFoAmount: money(r.foPayment),
      settlementDate: "",
      settlementId: "",
      status: (r.paymentType === "ONLINE" ? "ONLINE" : "COD") as "COD" | "ONLINE",
      createdAt: r.dated ?? "",
      updatedAt: r.dated ?? "",
    })),
  );
}

// ── Locations (Store/getStoreLocations: the areas stores are in) ──────────
export async function loadLocations() {
  return sno(
    (await report("Store/getStoreLocations")).map((r, i) => ({
      id: String(i + 1),
      city: r.city ?? "",
      areaName: r.location_name ?? "",
      status: "Active" as const,
      createdAt: "",
      updatedAt: "",
      latitude: r.latitude,
      longitude: r.longitude,
    })),
  );
}

// ── Dashboard (Dashboard/getInfo, Dashboard/getDboyPayments, Store/getStoreDashboard) ──
export async function loadDashboard() {
  const [info, db, store] = await Promise.all([
    api.get<any>("Dashboard/getInfo"),
    api.get<any>("Dashboard/getDboyPayments").catch(() => ({ result: {} })),
    api.get<any>("Store/getStoreDashboard").catch(() => ({ result: {} })),
  ]);
  const r = info.result ?? {};
  return {
    totalOrders: n(r.totalOrders),
    totalProducts: n(r.totalProducts),
    totalLocations: n(r.totalLocations),
    totalStores: n(r.totalStoresCount),
    totalEmployees: n(r.totalEmployees),
    totalCustomers: n(r.totalCustomers),
    totalPayments: money(r.totalPayments),
    totalAppAmount: money(r.totalAppAmount),
    foPaymentTotal: money(r.foPaymentTotal),
    foPaymentPending: money(r.foPaymentPending),
    dbTotal: money((db as any).result?.totalAmount),
    storeTotal: money((store as any).result?.totalStoreAmount),
  };
}

// ── Franchise (franchise owners = users with role 9; their stores have franchise_id) ──
export async function loadFranchises() {
  return (await byRole(ROLE.FRANCHISE)).map((u) => ({
    id: String(u.id),
    storeName: u.name ?? "",
    location: u.city ?? "",
    manager: u.name ?? "",
    phone: u.phone ?? "",
    email: u.email ?? "",
    radius: n(u.radius),
    percentage: n(u.fo_share),
    status: statusOf(u.status) as "Active" | "Inactive" | "Pending",
    hours: "",
    createdAt: u.created_date ?? "",
    updatedAt: u.created_date ?? "",
  }));
}

let storesCache: { at: number; rows: Row[] } | null = null;
async function storeRows() {
  if (storesCache && Date.now() - storesCache.at < 10000) return storesCache.rows;
  storesCache = { at: Date.now(), rows: await list<Row>(api.get("Store/list")) };
  return storesCache.rows;
}

/** A franchise partner's stores (store.franchise_id = the owner's user id). */
async function partnerStores(partnerName: string) {
  const owner = (await byRole(ROLE.FRANCHISE)).find((u) => u.name === partnerName || String(u.id) === partnerName);
  if (!owner) return [];
  return (await storeRows()).filter((s) => String(s.franchise_id) === String(owner.id));
}

export async function loadLocationsByPartner(partnerName: string) {
  const stores = await partnerStores(partnerName);
  const seen = new Map<string, Row>();
  for (const s of stores) {
    const key = s.location_name || s.city || "";
    if (key && !seen.has(key)) seen.set(key, s);
  }
  return [...seen.entries()].map(([area, s], i) => ({
    id: area,
    sno: i + 1,
    city: s.city ?? "",
    areaName: area,
    partnerName,
  }));
}

export async function loadStoresByLocation(locationId: string) {
  return (await storeRows())
    .filter((s) => (s.location_name || s.city) === locationId)
    .map((s) => ({
      id: String(s.id),
      name: s.name ?? "",
      address: s.address ?? "",
      city: s.city ?? "",
      manager: s.contact_name ?? "",
      contact: s.contact_one ?? "",
      status: statusOf(s.status) as "Active" | "Inactive" | "Pending",
      type: s.store_type ?? "",
      sales: 0,
      locationId,
    }));
}

/** Saves a franchise owner (User/addUser or User/update with role 9). */
export async function saveFranchise(f: { id?: string; storeName: string; phone: string; email?: string; location?: string; radius?: number; percentage?: number; status?: string }) {
  invalidateUsers();
  const body = {
    name: f.storeName,
    phone: f.phone,
    email: f.email,
    city: f.location,
    radius: f.radius ? String(f.radius) : undefined,
    foShare: f.percentage ? String(f.percentage) : undefined,
    status: f.status === "Inactive" ? "DISABLED" : "ACTIVE", // user.status is ENUM(ACTIVE, BLOCKED, DISABLED)
  };
  if (f.id) {
    await api.put("User/update", { id: f.id, ...body });
    return f.id;
  }
  const { result } = await api.post<any>("User/addUser", { ...body, role_id: ROLE.FRANCHISE });
  return String(result?.id ?? "");
}

// ── Master store (store whose prices the Master Store screen edits) ───────
export const MASTER_STORE_ID = String(import.meta.env.VITE_MASTER_STORE_ID || "62");

export const toPricing = (p: Row) => {
  const offerPrice = Number(p.offer_price) || 0;
  const appPct = Number(p.gsp_percentage) || 0;
  return {
    id: String(p.id),
    quantity: p.qty || p.quantity || "",
    uom: p.measure ?? "",
    purchasePrice: money(p.purchase_price),
    price: money(p.price),
    offerPercentage: money(p.offer),
    appSalePrice: money(offerPrice),
    cgst: money(p.c_gst),
    sgst: money(p.s_gst),
    appPercentage: appPct,
    appAmount: money((offerPrice * appPct) / 100),
    status: isOn(p.status),
  };
};

export async function loadMasterStoreProducts() {
  const [products, prices, cats, subs] = await Promise.all([
    list<Row>(api.get("Product/list")),
    list<Row>(api.get("Product/storeProductList", { storeId: MASTER_STORE_ID })),
    list<Row>(api.get("Category/list")),
    list<Row>(api.get("SubCategory/list")),
  ]);
  const catName = new Map(cats.map((c) => [String(c.id), String(c.name ?? "").trim()]));
  const subName = new Map(subs.map((s) => [String(s.id), String(s.name ?? "").trim()]));
  const byProduct = new Map<string, Row[]>();
  for (const p of prices) {
    const k = String(p.product_id);
    if (!byProduct.has(k)) byProduct.set(k, []);
    byProduct.get(k)!.push(p);
  }
  return products
    .filter((r) => byProduct.has(String(r.id)))
    .map((r) => {
      const rows = byProduct.get(String(r.id))!;
      return {
        id: String(r.id),
        image: imageUrl(r.productImage),
        nxImage: imageUrl(r.image_path),
        name: r.product_name ?? "",
        stocks: 0,
        calories: n(r.cal_grm),
        fat: n(r.fat_grm),
        carb: n(r.carbs_grm),
        protein: n(r.protein_grm),
        section: "Products",
        category: catName.get(String(r.category_id)) ?? "",
        subCategory: subName.get(String(r.subcategory_id)) ?? "",
        status: (rows.some((p) => isOn(p.status)) ? "active" : "inactive") as "active" | "inactive",
        createdAt: r.created_at ?? "",
        updatedAt: r.updated_at ?? "",
        pricings: rows.map(toPricing),
      };
    });
}

/** ProductPrice/update body for a master-store price row. */
export function priceBody(productId: string, p: any) {
  return {
    id: p.id && !String(p.id).includes("-") ? p.id : undefined, // ids made by the screen look like "<product>-<time>"
    productId,
    storeId: MASTER_STORE_ID,
    qty: String(p.quantity ?? ""),
    quantity: `${p.quantity ?? ""} ${p.uom ?? ""}`.trim(),
    measure: p.uom,
    purchase_price: p.purchasePrice ? String(p.purchasePrice) : undefined,
    price: p.price ? String(p.price) : undefined,
    offer: p.offerPercentage ? String(p.offerPercentage) : undefined,
    c_gst: p.cgst ? String(p.cgst) : "0",
    s_gst: p.sgst ? String(p.sgst) : "0",
    gsp_percentage: p.appPercentage ? String(p.appPercentage) : undefined,
    status: p.status === false ? "NO" : "YES",
  };
}
