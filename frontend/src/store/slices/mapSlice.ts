import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Feature, MapState, UndoRedoState } from "../../types";

// Command pattern for undo/redo operations
interface Command {
  execute(): void;
  undo(): void;
}

interface AddPolygonCommand extends Command {
  feature: Feature;
  index: number;
}

interface DeletePolygonCommand extends Command {
  feature: Feature;
  index: number;
}

interface UpdatePolygonCommand extends Command {
  oldFeature: Feature;
  newFeature: Feature;
  index: number;
}

const initialState: UndoRedoState = {
  past: [],
  present: {
    features: [],
    timestamp: Date.now(),
  },
  future: [],
};

const mapSlice = createSlice({
  name: "map",
  initialState,
  reducers: {
    setMapData: (state, action: PayloadAction<Feature[]>) => {
      state.present = {
        features: action.payload,
        timestamp: Date.now(),
      };
      state.past = [];
      state.future = [];
    },

    addPolygon: (state, action: PayloadAction<Feature>) => {
      // Save current state to past
      state.past.push({ ...state.present });

      // Add new polygon to present
      state.present.features.push(action.payload);
      state.present.timestamp = Date.now();

      // Clear future (new action invalidates redo)
      state.future = [];
    },

    deletePolygon: (state, action: PayloadAction<string>) => {
      const index = state.present.features.findIndex(
        (f) => f.properties.id === action.payload
      );

      if (index !== -1) {
        // Save current state to past
        state.past.push({ ...state.present });

        // Remove polygon from present
        state.present.features.splice(index, 1);
        state.present.timestamp = Date.now();

        // Clear future
        state.future = [];
      }
    },

    updatePolygon: (
      state,
      action: PayloadAction<{ id: string; feature: Feature }>
    ) => {
      const index = state.present.features.findIndex(
        (f) => f.properties.id === action.payload.id
      );

      if (index !== -1) {
        // Save current state to past
        state.past.push({ ...state.present });

        // Update polygon in present
        state.present.features[index] = action.payload.feature;
        state.present.timestamp = Date.now();

        // Clear future
        state.future = [];
      }
    },

    undo: (state) => {
      if (state.past.length > 0) {
        // Move current state to future
        state.future.unshift({ ...state.present });

        // Restore previous state
        state.present = state.past.pop()!;
      }
    },

    redo: (state) => {
      if (state.future.length > 0) {
        // Save current state to past
        state.past.push({ ...state.present });

        // Restore future state
        state.present = state.future.shift()!;
      }
    },

    clearHistory: (state) => {
      state.past = [];
      state.future = [];
    },
  },
});

export const {
  setMapData,
  addPolygon,
  deletePolygon,
  updatePolygon,
  undo,
  redo,
  clearHistory,
} = mapSlice.actions;

// Selectors
export const selectCurrentFeatures = (state: { map: UndoRedoState }) =>
  state.map.present.features;

export const selectCanUndo = (state: { map: UndoRedoState }) =>
  state.map.past.length > 0;

export const selectCanRedo = (state: { map: UndoRedoState }) =>
  state.map.future.length > 0;

export const selectMapState = (state: { map: UndoRedoState }) =>
  state.map.present;

export default mapSlice.reducer;
