// src/modules/shop/categories/categorySlice.ts
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Categories, productCount, Row } from "../../../api/catalog";
import { dateOnly, imageUrl, isOn } from "../../../api/client";

export interface Category {
  id: string;
  name: string;
  /** Not stored by the API; kept for the table layout. */
  description: string;
  image: string;
  status: "Active" | "Inactive";
  /** Products in this category. */
  items: number;
  createdDate: string;
  sortOrder: number;
}

interface CategoryState {
  categories: Category[];
  search: string;
  selectedCategory: Category | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: CategoryState = {
  search: "",
  selectedCategory: null,
  categories: [],
  status: "idle",
  error: null,
};

const toCategory = (r: Row, items = 0): Category => ({
  id: String(r.id),
  name: r.name ?? "",
  description: "",
  image: imageUrl(r.image_path),
  status: isOn(r.status) ? "Active" : "Inactive",
  items,
  createdDate: dateOnly(r.created_at),
  sortOrder: Number(r.sort_order ?? 0),
});

export const fetchCategories = createAsyncThunk("categories/fetch", async () => {
  const rows = await Categories.list();
  const counts = await Promise.all(rows.map((r) => productCount({ categoryId: String(r.id) }).catch(() => 0)));
  return rows.map((r, i) => toCategory(r, counts[i]));
});

/** Creates (no id) or updates a category, then uploads the image if one was chosen. */
export const saveCategory = createAsyncThunk(
  "categories/save",
  async (input: { id?: string; name: string; status: Category["status"]; imageFile?: File | null }, { dispatch }) => {
    const id = await Categories.save({ id: input.id, name: input.name, status: input.status === "Active" ? "YES" : "NO" });
    if (input.imageFile) await Categories.uploadImage(id, input.imageFile);
    await dispatch(fetchCategories());
    return id;
  },
);

export const removeCategory = createAsyncThunk("categories/remove", async (id: string) => {
  await Categories.remove(id);
  return id;
});

export const toggleCategoryStatus = createAsyncThunk("categories/toggle", async (cat: Category) => {
  const status = cat.status === "Active" ? "Inactive" : "Active";
  await Categories.save({ id: cat.id, status: status === "Active" ? "YES" : "NO" });
  return { id: cat.id, status } as const;
});

const categorySlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setSelectedCategory(state, action: PayloadAction<Category | null>) {
      state.selectedCategory = action.payload;
    },
    // Local-only updates, kept for components that still use them.
    addCategory(state, action: PayloadAction<Category>) {
      state.categories.unshift(action.payload);
    },
    updateCategory(state, action: PayloadAction<Category>) {
      const index = state.categories.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) state.categories[index] = action.payload;
    },
    deleteCategory(state, action: PayloadAction<string>) {
      state.categories = state.categories.filter((c) => c.id !== action.payload);
    },
    incrementItems(state, action: PayloadAction<string>) {
      const category = state.categories.find((c) => c.id === action.payload);
      if (category) category.items += 1;
    },
    decrementItems(state, action: PayloadAction<string>) {
      const category = state.categories.find((c) => c.id === action.payload);
      if (category && category.items > 0) category.items -= 1;
    },
    setItems(state, action: PayloadAction<{ categoryId: string; count: number }>) {
      const category = state.categories.find((c) => c.id === action.payload.categoryId);
      if (category) category.items = action.payload.count;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchCategories.pending, (s) => {
      s.status = "loading";
      s.error = null;
    })
      .addCase(fetchCategories.fulfilled, (s, a) => {
        s.status = "succeeded";
        s.categories = a.payload;
      })
      .addCase(fetchCategories.rejected, (s, a) => {
        s.status = "failed";
        s.error = a.error.message ?? "Could not load categories";
      })
      .addCase(removeCategory.fulfilled, (s, a) => {
        s.categories = s.categories.filter((c) => c.id !== a.payload);
      })
      .addCase(toggleCategoryStatus.fulfilled, (s, a) => {
        const c = s.categories.find((x) => x.id === a.payload.id);
        if (c) c.status = a.payload.status;
      });
  },
});

export const {
  setSearch,
  addCategory,
  setSelectedCategory,
  updateCategory,
  deleteCategory,
  incrementItems,
  decrementItems,
  setItems,
} = categorySlice.actions;

export default categorySlice.reducer;
