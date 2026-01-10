// src/modules/fitness/fitnessSubcategorySlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface FitnessSubcategory {
  id: string;
  name: string;
  mainCategory: string;
  description: string;
  status: "Active" | "Inactive";
  programs: number;
  bookings: number;
  createdDate: string;
}

interface FitnessSubcategoryState {
  subcategories: FitnessSubcategory[];
  search: string;
  selectedSubcategory: FitnessSubcategory | null;
}

const initialState: FitnessSubcategoryState = {
  search: "",
  selectedSubcategory: null,
  subcategories: [
    {
      id: "1",
      name: "Yoga",
      mainCategory: "Mind & Body",
      description: "Traditional and modern yoga practices for all levels",
      status: "Active",
      programs: 45,
      bookings: 120,
      createdDate: "2024-01-15",
    },
    {
      id: "2",
      name: "Strength Training",
      mainCategory: "Physical Fitness",
      description:
        "Build muscle and increase strength with resistance exercises",
      status: "Active",
      programs: 32,
      bookings: 85,
      createdDate: "2024-01-12",
    },
    {
      id: "3",
      name: "Cardio Workouts",
      mainCategory: "Physical Fitness",
      description: "Improve cardiovascular health and burn calories",
      status: "Active",
      programs: 28,
      bookings: 95,
      createdDate: "2024-01-10",
    },
  ],
};

const fitnessSubcategorySlice = createSlice({
  name: "fitnessSubcategories",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    addSubcategory(state, action: PayloadAction<FitnessSubcategory>) {
      state.subcategories.unshift(action.payload);
    },
    setSelectedSubcategory(
      state,
      action: PayloadAction<FitnessSubcategory | null>
    ) {
      state.selectedSubcategory = action.payload;
    },
    updateSubcategory(state, action: PayloadAction<FitnessSubcategory>) {
      const index = state.subcategories.findIndex(
        (c) => c.id === action.payload.id
      );
      if (index !== -1) state.subcategories[index] = action.payload;
    },
    deleteSubcategory(state, action: PayloadAction<string>) {
      state.subcategories = state.subcategories.filter(
        (c) => c.id !== action.payload
      );
    },
    // New actions for managing programs
    incrementPrograms(state, action: PayloadAction<string>) {
      const subcategory = state.subcategories.find(
        (c) => c.id === action.payload
      );
      if (subcategory) {
        subcategory.programs += 1;
      }
    },
    decrementPrograms(state, action: PayloadAction<string>) {
      const subcategory = state.subcategories.find(
        (c) => c.id === action.payload
      );
      if (subcategory && subcategory.programs > 0) {
        subcategory.programs -= 1;
      }
    },
    setPrograms(
      state,
      action: PayloadAction<{ subcategoryId: string; count: number }>
    ) {
      const subcategory = state.subcategories.find(
        (c) => c.id === action.payload.subcategoryId
      );
      if (subcategory) {
        subcategory.programs = action.payload.count;
      }
    },
    // New actions for managing bookings
    incrementBookings(state, action: PayloadAction<string>) {
      const subcategory = state.subcategories.find(
        (c) => c.id === action.payload
      );
      if (subcategory) {
        subcategory.bookings += 1;
      }
    },
    decrementBookings(state, action: PayloadAction<string>) {
      const subcategory = state.subcategories.find(
        (c) => c.id === action.payload
      );
      if (subcategory && subcategory.bookings > 0) {
        subcategory.bookings -= 1;
      }
    },
    setBookings(
      state,
      action: PayloadAction<{ subcategoryId: string; count: number }>
    ) {
      const subcategory = state.subcategories.find(
        (c) => c.id === action.payload.subcategoryId
      );
      if (subcategory) {
        subcategory.bookings = action.payload.count;
      }
    },
  },
});

export const {
  setSearch,
  addSubcategory,
  setSelectedSubcategory,
  updateSubcategory,
  deleteSubcategory,
  incrementPrograms,
  decrementPrograms,
  setPrograms,
  incrementBookings,
  decrementBookings,
  setBookings,
} = fitnessSubcategorySlice.actions;

export default fitnessSubcategorySlice.reducer;
