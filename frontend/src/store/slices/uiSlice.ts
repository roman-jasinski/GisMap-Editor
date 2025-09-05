import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UIState, Polygon, Category } from "../../types";

const initialState: UIState = {
  selectedPolygon: null,
  selectedCategory: null,
  isDrawing: false,
  isEditing: false,
  showLegend: true,
  showToolbar: true,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSelectedPolygon: (state, action: PayloadAction<Polygon | null>) => {
      state.selectedPolygon = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<Category | null>) => {
      state.selectedCategory = action.payload;
    },
    setIsDrawing: (state, action: PayloadAction<boolean>) => {
      state.isDrawing = action.payload;
    },
    setIsEditing: (state, action: PayloadAction<boolean>) => {
      state.isEditing = action.payload;
    },
    toggleLegend: (state) => {
      state.showLegend = !state.showLegend;
    },
    toggleToolbar: (state) => {
      state.showToolbar = !state.showToolbar;
    },
    setShowLegend: (state, action: PayloadAction<boolean>) => {
      state.showLegend = action.payload;
    },
    setShowToolbar: (state, action: PayloadAction<boolean>) => {
      state.showToolbar = action.payload;
    },
    resetUI: (state) => {
      state.selectedPolygon = null;
      state.selectedCategory = null;
      state.isDrawing = false;
      state.isEditing = false;
    },
  },
});

export const {
  setSelectedPolygon,
  setSelectedCategory,
  setIsDrawing,
  setIsEditing,
  toggleLegend,
  toggleToolbar,
  setShowLegend,
  setShowToolbar,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
