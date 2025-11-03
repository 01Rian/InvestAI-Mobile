/* eslint-disable @typescript-eslint/no-require-imports */
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { Platform } from "react-native";
import { persistReducer, persistStore } from "redux-persist";
import aiReducer from "./slices/aiSlice";
import authReducer from "./slices/authSlice";
import portfolioReducer from "./slices/portfolioSlice";
import positionReducer from "./slices/positionSlice";

let storage: any;
if (typeof window === "undefined") {
  const memoryStorage = (() => {
    const store: Record<string, string> = {};
    return {
      getItem: (key: string) => Promise.resolve(store[key] ?? null),
      setItem: (key: string, value: string) => {
        store[key] = value;
        return Promise.resolve();
      },
      removeItem: (key: string) => {
        delete store[key];
        return Promise.resolve();
      },
    };
  })();
  storage = memoryStorage;
} else if (Platform.OS === "web") {
  storage = require("redux-persist/lib/storage").default;
} else {
  storage = require("@react-native-async-storage/async-storage").default;
}

const rootReducer = combineReducers({
  auth: authReducer,
  portfolio: portfolioReducer,
  position: positionReducer,
  ai: aiReducer,
});

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE", "persist/REGISTER"],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
