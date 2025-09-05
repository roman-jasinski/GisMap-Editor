import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Map, Polygon, Category, MapState } from "../../types";
import { apiService } from "../../services/api";

// Async thunks for API calls
export const fetchMaps = createAsyncThunk("map/fetchMaps", async () => {
  const response = await apiService.getMaps();
  return response;
});

export const fetchMapById = createAsyncThunk(
  "map/fetchMapById",
  async (mapId: number) => {
    const response = await apiService.getMapById(mapId);
    return response;
  }
);

export const fetchMapGeoJSON = createAsyncThunk(
  "map/fetchMapGeoJSON",
  async (mapId: number) => {
    const response = await apiService.getMapGeoJSON(mapId);
    return response;
  }
);

export const fetchCategories = createAsyncThunk(
  "map/fetchCategories",
  async () => {
    const response = await apiService.getCategories();
    return response;
  }
);

export const saveMap = createAsyncThunk(
  "map/saveMap",
  async (payload: { mapId: number; polygons: Polygon[] }) => {
    const response = await apiService.saveMap(payload.mapId, payload.polygons);
    return response;
  }
);

const initialState: MapState = {
  currentMap: null,
  polygons: [],
  categories: [],
  isLoading: false,
  error: null,
};

const mapSlice = createSlice({
  name: "map",
  initialState,
  reducers: {
    setCurrentMap: (state, action: PayloadAction<Map | null>) => {
      state.currentMap = action.payload;
    },
    setPolygons: (state, action: PayloadAction<Polygon[]>) => {
      state.polygons = action.payload;
    },
    addPolygon: (state, action: PayloadAction<Polygon>) => {
      state.polygons.push(action.payload);
    },
    updatePolygon: (
      state,
      action: PayloadAction<{ id: number; updates: Partial<Polygon> }>
    ) => {
      const index = state.polygons.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.polygons[index] = {
          ...state.polygons[index],
          ...action.payload.updates,
        };
      }
    },
    deletePolygon: (state, action: PayloadAction<number>) => {
      state.polygons = state.polygons.filter((p) => p.id !== action.payload);
    },
    updatePolygonCategory: (
      state,
      action: PayloadAction<{
        id: number;
        categoryId: number;
        categoryName: string;
        categoryColor: string;
      }>
    ) => {
      const polygon = state.polygons.find((p) => p.id === action.payload.id);
      if (polygon) {
        polygon.category = action.payload.categoryId;
        polygon.category_name = action.payload.categoryName;
        polygon.category_color = action.payload.categoryColor;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    resetMapState: (state) => {
      state.currentMap = null;
      state.polygons = [];
      state.isLoading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch maps
      .addCase(fetchMaps.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMaps.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle maps list response
      })
      .addCase(fetchMaps.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch maps";
      })

      // Fetch map by ID
      .addCase(fetchMapById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMapById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentMap = action.payload;
        state.polygons = action.payload.polygons;
      })
      .addCase(fetchMapById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch map";
      })

      // Fetch map GeoJSON
      .addCase(fetchMapGeoJSON.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMapGeoJSON.fulfilled, (state, action) => {
        state.isLoading = false;
        // Convert GeoJSON features to polygons
        const polygons: Polygon[] = action.payload.features.map(
          (feature, index) => ({
            id: feature.properties.id || Date.now() + index,
            name: feature.properties.name || "",
            category: 0, // Will be set based on category name
            category_name: feature.properties.category,
            category_color: feature.properties.category_color,
            geometry: feature.geometry,
            properties: feature.properties.properties || {},
            area: feature.properties.area,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
        );
        state.polygons = polygons;
      })
      .addCase(fetchMapGeoJSON.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch map GeoJSON";
      })

      // Fetch categories
      .addCase(fetchCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to fetch categories";
      })

      // Save map
      .addCase(saveMap.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(saveMap.fulfilled, (state, action) => {
        state.isLoading = false;
        // Map saved successfully
      })
      .addCase(saveMap.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to save map";
      });
  },
});

export const {
  setCurrentMap,
  setPolygons,
  addPolygon,
  updatePolygon,
  deletePolygon,
  updatePolygonCategory,
  clearError,
  resetMapState,
} = mapSlice.actions;

export default mapSlice.reducer;
