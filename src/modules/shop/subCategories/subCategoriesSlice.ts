import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { productCount, Row, SubCategories } from "../../../api/catalog";
import { imageUrl, mapLimit } from "../../../api/client";

export interface SubCategory {
  id: number;
  name: string;
  /** Name of the parent category. */
  mainCategory: string;
  categoryId: string;
  /** Not stored by the API; kept for the table layout. */
  description: string;
  /**
   * SubCategory/list does not return status, so rows load as "Active";
   * toggling still saves the new status.
   */
  status: "Active" | "Inactive";
  items: number;
  order: number;
  image: string;
}

interface SubCategoriesState {
  subCategories: SubCategory[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: SubCategoriesState = { subCategories: [], status: "idle", error: null };

const toSubCategory = (r: Row, items: number, index: number): SubCategory => ({
  id: Number(r.id),
  name: r.name ?? "",
  mainCategory: r.categoryName ?? "",
  categoryId: String(r.category_id ?? ""),
  description: "",
  status: r.status === undefined || r.status === "YES" ? "Active" : "Inactive",
  items,
  order: Number(r.sort_order ?? index + 1),
  image: imageUrl(r.image_path),
});

export const fetchSubCategories = createAsyncThunk("subCategories/fetch", async () => {
  const rows = await SubCategories.list();
  const counts = await mapLimit(rows, 6, (r) => productCount({ subCategoryId: String(r.id) }).catch(() => 0));
  return rows.map((r, i) => toSubCategory(r, counts[i], i));
});

export const saveSubCategory = createAsyncThunk(
  "subCategories/save",
  async (
    input: { id?: number; name: string; categoryId: string; status: SubCategory["status"]; imageFile?: File | null },
    { dispatch },
  ) => {
    const id = await SubCategories.save({
      id: input.id,
      name: input.name,
      categoryId: input.categoryId,
      status: input.status === "Active" ? "ACTIVE" : "DISABLED", // sub_category.status is ENUM(ACTIVE, DISABLED)
    });
    if (input.imageFile) await SubCategories.uploadImage(id, input.imageFile);
    await dispatch(fetchSubCategories());
    return id;
  },
);

export const removeSubCategory = createAsyncThunk("subCategories/remove", async (id: number) => {
  await SubCategories.remove(String(id));
  return id;
});

export const toggleSubCategoryStatus = createAsyncThunk("subCategories/toggle", async (sc: SubCategory) => {
  const status = sc.status === "Active" ? "Inactive" : "Active";
  await SubCategories.save({ id: sc.id, status: status === "Active" ? "ACTIVE" : "DISABLED" });
  return { id: sc.id, status } as const;
});

const subCategoriesSlice = createSlice({
  name: "subCategories",
  initialState,
  reducers: {
    // Local-only updates, kept for components that still use them.
    addSubCategory: (state, action: PayloadAction<Omit<SubCategory, "id">>) => {
      state.subCategories.push({ ...action.payload, id: Date.now() });
    },
    editSubCategory: (state, action: PayloadAction<SubCategory>) => {
      const index = state.subCategories.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) state.subCategories[index] = action.payload;
    },
    updateSubCategory: (state, action: PayloadAction<SubCategory>) => {
      const index = state.subCategories.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) state.subCategories[index] = action.payload;
    },
    deleteSubCategory: (state, action: PayloadAction<number>) => {
      state.subCategories = state.subCategories.filter((c) => c.id !== action.payload);
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchSubCategories.pending, (s) => {
      s.status = "loading";
      s.error = null;
    })
      .addCase(fetchSubCategories.fulfilled, (s, a) => {
        s.status = "succeeded";
        s.subCategories = a.payload;
      })
      .addCase(fetchSubCategories.rejected, (s, a) => {
        s.status = "failed";
        s.error = a.error.message ?? "Could not load sub categories";
      })
      .addCase(removeSubCategory.fulfilled, (s, a) => {
        s.subCategories = s.subCategories.filter((c) => c.id !== a.payload);
      })
      .addCase(toggleSubCategoryStatus.fulfilled, (s, a) => {
        const c = s.subCategories.find((x) => x.id === a.payload.id);
        if (c) c.status = a.payload.status;
      });
  },
});

export const { addSubCategory, editSubCategory, updateSubCategory, deleteSubCategory } = subCategoriesSlice.actions;

export default subCategoriesSlice.reducer;
