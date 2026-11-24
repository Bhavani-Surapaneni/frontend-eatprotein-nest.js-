/** Nutrition intelligence staff endpoints (/nutrition/admin/*, /nutrition/products/:id). */
import { platform } from "./platform";

export type Status = "NO_DATA" | "SUSPECT" | "CONFLICT" | "UNRATED" | "REVIEW" | "RATED";
export type ReviewState = "PENDING" | "APPROVED" | "REJECTED" | "ALL";

export interface WorkItem {
  productId: number;
  name: string;
  imagePath: string | null;
  categoryId: number;
  categoryName: string;
  storeCount: number;
  productForm: string | null;
  micronutrientCount: number;
  status: Status;
  issues: string[];
  conflicts: { field: string; name: string; unit: string; current: { source: string; value: number }; others: { source: string; value: number }[] }[];
  missingFacts: string[];
  grade: string | null;
  color: string | null;
  source: string | null;
  matchConfidence: number | null;
  // reviews only
  review?: ReviewState;
  reviewNote?: string | null;
  reviewedByName?: string | null;
  reviewedAt?: string | null;
  isVerified?: boolean;
}

export interface Paged<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const STATUS_LABELS: Record<Status, string> = {
  NO_DATA: "No data",
  SUSPECT: "Suspect values",
  CONFLICT: "Sources disagree",
  UNRATED: "Not enough to grade",
  REVIEW: "Needs review",
  RATED: "Rated",
};

export const GRADE_LABELS: Record<string, string> = {
  EXCELLENT: "Excellent",
  VERY_GOOD: "Very good",
  GOOD: "Good",
  MODERATE: "Moderate",
  LIMIT: "Limit",
  UNRATED: "Unrated",
};

export const Nutrition = {
  summary: () => platform.get("nutrition/admin/intelligence/summary"),
  rescore: () => platform.post("nutrition/admin/intelligence/rescore"),
  rules: () => platform.get("nutrition/admin/rules"),

  worklist: (p: { status?: string; form?: string; categoryId?: string; q?: string; page?: number; limit?: number }) =>
    platform.get<Paged<WorkItem> & { counts: Record<string, number>; forms: Record<string, number>; categories: { id: number; name: string; count: number }[] }>(
      "nutrition/admin/worklist",
      p,
    ),
  reviews: (p: { review?: string; source?: string; categoryId?: string; q?: string; page?: number; limit?: number }) =>
    platform.get<Paged<WorkItem> & { counts: Record<string, number>; sourceCounts: Record<string, number>; categories: { id: number; name: string; count: number }[] }>(
      "nutrition/admin/reviews",
      p,
    ),
  reviewHistory: (productId: number | string) => platform.get(`nutrition/admin/reviews/${productId}`),
  approve: (productId: number | string, note?: string) => platform.post(`nutrition/admin/reviews/${productId}/approve`, { note: note || undefined }),
  reject: (productId: number | string, note: string) => platform.post(`nutrition/admin/reviews/${productId}/reject`, { note }),

  product: (productId: number | string) => platform.get(`nutrition/admin/products/${productId}`),
  sources: (productId: number | string) => platform.get(`nutrition/admin/products/${productId}/sources`),
  unlinkSource: (productId: number | string, recordId: number) => platform.delete(`nutrition/admin/products/${productId}/sources/${recordId}`),
  scoreHistory: (productId: number | string) => platform.get(`nutrition/products/${productId}/score-history`),
  save: (productId: number | string, body: unknown) => platform.put(`nutrition/products/${productId}`, body),
  preview: (body: unknown) => platform.post("nutrition/score/preview", body),
  autoFill: (productId: number | string, body: unknown = {}) => platform.post(`nutrition/admin/products/${productId}/auto-fill`, body),
  lookup: (q: { name?: string; barcode?: string }) => platform.post("nutrition/admin/lookup", q),

  batch: () => platform.get("nutrition/admin/auto-fill/batch"),
  startBatch: (limit?: number) => platform.post("nutrition/admin/auto-fill/batch", limit ? { limit } : {}),
  cancelBatch: () => platform.post("nutrition/admin/auto-fill/batch/cancel"),

  recipes: (p: { q?: string; page?: number; limit?: number } = {}) => platform.get<Paged<any>>("nutrition/admin/recipes", p),
  createRecipe: (body: unknown) => platform.post("nutrition/admin/recipes", body),
  updateRecipe: (id: number, body: unknown) => platform.patch(`nutrition/admin/recipes/${id}`, body),
  deleteRecipe: (id: number) => platform.delete(`nutrition/admin/recipes/${id}`),
  searchProducts: (search: string) => platform.get<any[]>("nutrition/admin/combo-products", { search }),
};

export const Subscriptions = {
  deliveries: (p: { date: string; storeId?: string; status?: string; page?: number; limit?: number }) => platform.get("subscriptions/admin/deliveries", p),
  holidays: (from?: string) => platform.get<any[]>("subscriptions/admin/holidays", { from }),
  addHoliday: (body: { date: string; storeId: number; reason: string }) => platform.post("subscriptions/admin/holidays", body),
  removeHoliday: (id: string | number) => platform.delete(`subscriptions/admin/holidays/${id}`),
  timeSlots: () => platform.get<any[]>("subscriptions/admin/time-slots"),
  addTimeSlot: (body: { label: string; startTime: string; endTime: string; sortOrder?: number }) => platform.post("subscriptions/admin/time-slots", body),
  updateTimeSlot: (id: string, body: Record<string, unknown>) => platform.patch(`subscriptions/admin/time-slots/${id}`, body),
  runScheduler: () => platform.post("subscriptions/admin/scheduler/run"),
};
