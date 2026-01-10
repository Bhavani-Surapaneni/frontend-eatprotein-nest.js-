// src/modules/fitness/fitnessSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface FitnessCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  status: "Active" | "Inactive";
  programs: number;
  createdDate: string;
}

interface FitnessState {
  categories: FitnessCategory[];
  search: string;
  selectedCategory: FitnessCategory | null;
}

const initialState: FitnessState = {
  search: "",
  selectedCategory: null,
  categories: [
    {
      id: "1",
      name: "Strength Training",
      description:
        "Build muscle and increase strength with resistance exercises",
      image:
        "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
      status: "Active",
      programs: 42,
      createdDate: "2024-01-15",
    },
    {
      id: "2",
      name: "Cardio Workouts",
      description: "Improve cardiovascular health and burn calories",
      image:
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
      status: "Active",
      programs: 38,
      createdDate: "2024-01-12",
    },
    {
      id: "3",
      name: "Yoga & Flexibility",
      description: "Enhance flexibility, balance, and mind-body connection",
      image:
        "https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
      status: "Active",
      programs: 25,
      createdDate: "2024-01-10",
    },
  ],
};

const fitnessSlice = createSlice({
  name: "fitness",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    addCategory(state, action: PayloadAction<FitnessCategory>) {
      state.categories.unshift(action.payload);
    },
    setSelectedCategory(state, action: PayloadAction<FitnessCategory | null>) {
      state.selectedCategory = action.payload;
    },
    updateCategory(state, action: PayloadAction<FitnessCategory>) {
      const index = state.categories.findIndex(
        (c) => c.id === action.payload.id
      );
      if (index !== -1) state.categories[index] = action.payload;
    },
    deleteCategory(state, action: PayloadAction<string>) {
      state.categories = state.categories.filter(
        (c) => c.id !== action.payload
      );
    },
    // New actions for managing programs
    incrementPrograms(state, action: PayloadAction<string>) {
      const category = state.categories.find((c) => c.id === action.payload);
      if (category) {
        category.programs += 1;
      }
    },
    decrementPrograms(state, action: PayloadAction<string>) {
      const category = state.categories.find((c) => c.id === action.payload);
      if (category && category.programs > 0) {
        category.programs -= 1;
      }
    },
    setPrograms(
      state,
      action: PayloadAction<{ categoryId: string; count: number }>
    ) {
      const category = state.categories.find(
        (c) => c.id === action.payload.categoryId
      );
      if (category) {
        category.programs = action.payload.count;
      }
    },
  },
});

export const {
  setSearch,
  addCategory,
  setSelectedCategory,
  updateCategory,
  deleteCategory,
  incrementPrograms,
  decrementPrograms,
  setPrograms,
} = fitnessSlice.actions;

export default fitnessSlice.reducer;
