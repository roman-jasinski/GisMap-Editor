import { Middleware } from "@reduxjs/toolkit";
import { RootState } from "../index";
import { pushState } from "../slices/historySlice";

// Actions that should trigger history updates
const HISTORY_ACTIONS = [
  "map/addPolygon",
  "map/updatePolygon",
  "map/deletePolygon",
  "map/updatePolygonCategory",
  "map/setPolygons",
];

export const historyMiddleware: Middleware<{}, RootState> =
  (store) => (next) => (action) => {
    const result = next(action);

    // Check if this action should be tracked in history
    if (HISTORY_ACTIONS.includes(action.type)) {
      const state = store.getState();

      // Create a snapshot of the current map state
      const mapStateSnapshot = {
        currentMap: state.map.currentMap,
        polygons: [...state.map.polygons], // Deep copy
        categories: [...state.map.categories], // Deep copy
        isLoading: state.map.isLoading,
        error: state.map.error,
      };

      // Push to history
      store.dispatch(pushState(mapStateSnapshot));
    }

    return result;
  };
