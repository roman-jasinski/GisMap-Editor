import { configureStore } from "@reduxjs/toolkit";
import mapReducer from "./slices/mapSlice";
import uiReducer from "./slices/uiSlice";
import historyReducer from "./slices/historySlice";
import { historyMiddleware } from "./middleware/historyMiddleware";

export const store = configureStore({
  reducer: {
    map: mapReducer,
    ui: uiReducer,
    history: historyReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for serializable check
        ignoredActions: ["history/pushState", "history/undo", "history/redo"],
        // Ignore these field paths in all actions
        ignoredActionsPaths: ["meta.arg", "payload.timestamp"],
        // Ignore these paths in the state
        ignoredPaths: ["history.past", "history.future"],
      },
    }).concat(historyMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
