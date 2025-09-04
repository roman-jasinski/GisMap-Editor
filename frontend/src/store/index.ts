import { configureStore } from "@reduxjs/toolkit";
import mapReducer from "./slices/mapSlice";
import uiReducer from "./slices/uiSlice";

export const store = configureStore({
  reducer: {
    map: mapReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serialization checks
        ignoredActions: ["map/setMapData"],
        // Ignore these field paths in all actions
        ignoredActionPaths: ["payload.geometry"],
        // Ignore these paths in the state
        ignoredPaths: ["map.features"],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
