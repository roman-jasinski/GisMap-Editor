import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  loading: boolean;
  selectedCategory: string | null;
  selectedPolygonId: string | null;
  notification: {
    message: string;
    type: "success" | "error" | "info" | "warning";
    open: boolean;
  } | null;
  sidebarOpen: boolean;
  legendOpen: boolean;
}

const initialState: UIState = {
  loading: false,
  selectedCategory: null,
  selectedPolygonId: null,
  notification: null,
  sidebarOpen: true,
  legendOpen: true,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },

    setSelectedPolygonId: (state, action: PayloadAction<string | null>) => {
      state.selectedPolygonId = action.payload;
    },

    showNotification: (
      state,
      action: PayloadAction<{
        message: string;
        type: "success" | "error" | "info" | "warning";
      }>
    ) => {
      state.notification = {
        ...action.payload,
        open: true,
      };
    },

    hideNotification: (state) => {
      if (state.notification) {
        state.notification.open = false;
      }
    },

    clearNotification: (state) => {
      state.notification = null;
    },

    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },

    toggleLegend: (state) => {
      state.legendOpen = !state.legendOpen;
    },

    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },

    setLegendOpen: (state, action: PayloadAction<boolean>) => {
      state.legendOpen = action.payload;
    },
  },
});

export const {
  setLoading,
  setSelectedCategory,
  setSelectedPolygonId,
  showNotification,
  hideNotification,
  clearNotification,
  toggleSidebar,
  toggleLegend,
  setSidebarOpen,
  setLegendOpen,
} = uiSlice.actions;

export default uiSlice.reducer;
