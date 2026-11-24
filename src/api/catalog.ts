/**
 * Catalog endpoints. They share one shape:
 *   GET    {Resource}/list?...
 *   POST   {Resource}/update        JSON; no id creates, an id updates. Returns the saved row (with id).
 *   DELETE {Resource}/delete?id=
 *   POST   {Resource}/imageUpload   multipart: id, file
 */
import { api, list, uploadFile } from "./client";

export type Row = Record<string, any>;

export function resource(name: string) {
  return {
    list: (query?: Record<string, any>) => list<Row>(api.get(`${name}/list`, query)),
    /** Returns the id of the saved row. */
    save: async (body: Row): Promise<string> => {
      const { result } = await api.post<Row>(`${name}/update`, body);
      return String(result?.id ?? body.id ?? "");
    },
    remove: (id: string) => api.delete(`${name}/delete`, { id }),
    uploadImage: (id: string, file: File) => uploadFile(`${name}/imageUpload`, file, { id }),
  };
}

export const Categories = resource("Category");
export const SubCategories = resource("SubCategory");
export const Tags = resource("Tag");
export const Brands = resource("Brand");
export const Uoms = resource("Uom");

/** Number of products in a category or sub-category (Product/list itemCount). */
export async function productCount(query: { categoryId?: string; subCategoryId?: string }): Promise<number> {
  const env = await api.get("Product/list", { ...query, limit: 1, offset: 0 });
  return Number(env.itemCount?.totalFilterCount ?? 0);
}
