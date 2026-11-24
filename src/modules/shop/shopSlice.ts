// src/modules/shop/shopSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Categories, Row, SubCategories } from "../../api/catalog";
import { api, imageUrl, list } from "../../api/client";
import { statusOf } from "../../api/mappers";

export interface Nutrition {
  calories: string;
  fat: string;
  carb: string;
  protein: string;
  /** Nutrition label image (product image_path, uploaded with Product/imageNxUpload). */
  image?: string;
}

/**
 * A master product (product_nutrition). Prices and stock are per store in the
 * API (Stores → products), so `price` is empty and `stock` is 0 here.
 */
export interface ShopProduct {
  id: number;
  name: string;
  description: string;
  /** Latest product photo (Product/imageUpload). */
  image: string;
  price: string;
  stock: number;
  /** Category and sub-category names, as the screens show and filter them. */
  category: string;
  subCategory: string;
  categoryId?: string;
  subCategoryId?: string;
  nutrition: Nutrition;
  rating?: number;
  status?: "Active" | "Inactive";
  section?: string;
}

export interface Taxonomy {
  categories: { id: string; name: string }[];
  subCategories: { id: string; name: string; categoryId: string }[];
}

interface ShopState {
  products: ShopProduct[];
  taxonomy: Taxonomy;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  selectedProduct: ShopProduct | null;
}

const initialState: ShopState = {
  products: [],
  taxonomy: { categories: [], subCategories: [] },
  status: "idle",
  error: null,
  selectedProduct: null,
};

const num = (v: unknown) => (v === null || v === undefined || v === "" ? "" : String(v));

/** Loads every product (Product/list without a limit) plus the category tree. */
export const fetchProducts = createAsyncThunk("shop/fetchProducts", async () => {
  const [rows, cats, subs] = await Promise.all([list<Row>(api.get("Product/list")), Categories.list(), SubCategories.list()]);
  const taxonomy: Taxonomy = {
    categories: cats.map((c) => ({ id: String(c.id), name: String(c.name ?? "").trim() })),
    subCategories: subs.map((s) => ({ id: String(s.id), name: String(s.name ?? "").trim(), categoryId: String(s.category_id) })),
  };
  const catName = new Map(taxonomy.categories.map((c) => [c.id, c.name]));
  const subName = new Map(taxonomy.subCategories.map((s) => [s.id, s.name]));
  const products: ShopProduct[] = rows.map((r) => ({
    id: Number(r.id),
    name: r.product_name ?? "",
    description: r.description ?? "",
    image: imageUrl(r.productImage),
    price: "",
    stock: 0,
    category: catName.get(String(r.category_id)) ?? "",
    subCategory: subName.get(String(r.subcategory_id)) ?? "",
    categoryId: String(r.category_id ?? ""),
    subCategoryId: String(r.subcategory_id ?? ""),
    nutrition: {
      calories: num(r.cal_grm),
      fat: num(r.fat_grm),
      carb: num(r.carbs_grm),
      protein: num(r.protein_grm),
      image: imageUrl(r.image_path),
    },
    status: statusOf(r.status),
    section: "Products",
  }));
  return { products, taxonomy };
});

const shopSlice = createSlice({
  name: "shop",
  initialState,
  reducers: {
    // These update the list at once; src/api/sync.ts sends them to the API.
    addShopProduct: (state, action: PayloadAction<ShopProduct>) => {
      state.products.push({ ...action.payload, id: Date.now() });
    },
    editShopProduct: (state, action: PayloadAction<ShopProduct>) => {
      const index = state.products.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) state.products[index] = action.payload;
    },
    deleteShopProduct: (state, action: PayloadAction<number>) => {
      state.products = state.products.filter((p) => p.id !== action.payload);
    },
    setSelectedProduct: (state, action: PayloadAction<ShopProduct | null>) => {
      state.selectedProduct = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.products = action.payload.products;
        state.taxonomy = action.payload.taxonomy;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Could not load products";
      });
  },
});

export const { addShopProduct, editShopProduct, deleteShopProduct, setSelectedProduct } = shopSlice.actions;
export default shopSlice.reducer;
