/**
 * API rows → the shapes the panel's screens were designed with.
 * Fields the API has no column for get neutral values ("" / 0 / []).
 */
import { Row } from "./catalog";
import { imageUrl, isOn } from "./client";

export const statusOf = (v: unknown): "Active" | "Inactive" => (v === undefined || isOn(v) ? "Active" : "Inactive");
export const yesNo = (status: string | undefined) => (status === "Inactive" ? "NO" : "YES");

export const toBrand = (r: Row) => ({
  id: Number(r.id),
  name: r.name ?? "",
  category: "",
  subCategory: "",
  status: statusOf(r.status),
  logo: imageUrl(r.image_path) || undefined,
});

export const toUom = (r: Row) => ({
  id: Number(r.id),
  name: r.name ?? "",
  abbreviation: r.name ?? "",
  type: "Quantity" as const,
  baseUnit: false,
  conversion: 1,
  status: "Active" as const,
});

export const toTag = (r: Row) => ({
  id: String(r.id),
  name: r.name ?? "",
  description: "",
  products: [] as any[],
  usageCount: 0,
  status: statusOf(r.status),
});

export const toStoreTag = (r: Row) => ({
  id: String(r.id),
  name: r.name ?? "",
  description: "",
  storeIds: [] as string[],
  priority: "Medium" as const,
  status: statusOf(r.status),
});

/** Store row for pickers and lists that only need the basics. */
export const toStoreBasic = (r: Row) => ({
  id: String(r.id),
  name: r.name ?? "",
  address: r.address ?? "",
  city: r.city ?? "",
  state: "",
  zipCode: "",
  phone: r.contact_one ?? "",
  email: r.mail ?? "",
  manager: r.contact_name ?? "",
  status: statusOf(r.status),
  category: String(r.category_id ?? ""),
  categoryName: "",
  subcategory: "",
  subcategoryName: "",
  region: String(r.location_id ?? ""),
  regionName: r.location_name ?? "",
});
