import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Uoms } from "../../../api/catalog";
import { toUom } from "../../../api/mappers";

/**
 * The API stores only the unit's name; the other fields are display defaults.
 * Add/edit/delete are sent to the API by src/api/sync.ts.
 */
export interface UOM {
  id: number;
  name: string;
  abbreviation: string;
  type: "Quantity" | "Length" | "Weight" | "Volume";
  baseUnit: boolean;
  conversion: number;
  status: "Active" | "Inactive";
}

interface UOMState {
  uoms: UOM[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: UOMState = { uoms: [], status: "idle", error: null };

export const fetchUoms = createAsyncThunk("uom/fetch", async () => (await Uoms.list()).map(toUom) as UOM[]);

const uomSlice = createSlice({
  name: "uom",
  initialState,
  reducers: {
    addUOM: (state, action: PayloadAction<UOM>) => {
      state.uoms.push({ ...action.payload, id: Date.now() });
    },
    editUOM: (state, action: PayloadAction<UOM>) => {
      const index = state.uoms.findIndex((u) => u.id === action.payload.id);
      if (index !== -1) state.uoms[index] = action.payload;
    },
    deleteUOM: (state, action: PayloadAction<number>) => {
      state.uoms = state.uoms.filter((u) => u.id !== action.payload);
    },
    toggleUOMStatus: (state, action: PayloadAction<number>) => {
      const u = state.uoms.find((x) => x.id === action.payload);
      if (u) u.status = u.status === "Active" ? "Inactive" : "Active";
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchUoms.pending, (s) => {
      s.status = "loading";
      s.error = null;
    })
      .addCase(fetchUoms.fulfilled, (s, a) => {
        s.status = "succeeded";
        s.uoms = a.payload;
      })
      .addCase(fetchUoms.rejected, (s, a) => {
        s.status = "failed";
        s.error = a.error.message ?? "Could not load units";
      });
  },
});

export const { addUOM, editUOM, deleteUOM, toggleUOMStatus } = uomSlice.actions;
export default uomSlice.reducer;
