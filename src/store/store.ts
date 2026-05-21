import { combineReducers, configureStore } from "@reduxjs/toolkit"
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from "redux-persist"
import createWebStorage from "redux-persist/es/storage/createWebStorage"
import authReducer from "@/store/slices/authSlice"
import addressReducer from "@/store/slices/addressSlice"
import type { AuthState } from "@/types/auth"
import type { Address } from "@/types/auth"

const createNoopStorage = () => {
  return {
    getItem() {
      return Promise.resolve(null)
    },
    setItem(_key: string, value: unknown) {
      return Promise.resolve(value)
    },
    removeItem() {
      return Promise.resolve()
    },
  }
}

const storage = typeof window !== "undefined" ? createWebStorage("local") : createNoopStorage()

const authPersistConfig = {
  key: "auth",
  version: 1,
  storage,
  whitelist: ["user", "accessToken", "isAuthenticated"]
}


const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  address: addressReducer,
})

export type PersistedRootState = {
  auth: AuthState;
  address: {
    addresses: Address[];
    defaultAddress: Address | null;
    isLoading: boolean;
    error: string | null;
  };
}

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: import.meta.env.DEV,
})

export const persistor = persistStore(store)

export type RootState = PersistedRootState
export type AppDispatch = typeof store.dispatch