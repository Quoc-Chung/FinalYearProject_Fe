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
import searchReducer from "@/store/slices/searchSlice"
import addressReducer from "@/store/slices/addressSlice"
import categoryReducer from "@/store/slices/categorySlice"
import notificationReducer from "@/store/slices/notificationSlice"
import type { AuthState } from "@/types/auth"
import type { Address } from "@/types/auth"
import type { Category } from "@/api/category/categoryAPI"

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
  search: searchReducer,
  address: addressReducer,
  category: categoryReducer,
  notification: notificationReducer,
})

export type PersistedRootState = {
  auth: AuthState;
  search: {
    keyword: string;
  };
  address: {
    addresses: Address[];
    defaultAddress: Address | null;
    isLoading: boolean;
    error: string | null;
  };
  category: {
    categories: Category[];
    loading: boolean;
    error: string | null;
  };
  notification: {
    notifications: import("@/api/notification/notificationAPI").Notification[];
    unreadCount: number;
    isLoading: boolean;
    isLoadingMore: boolean;
    error: string | null;
    hasMore: boolean;
    currentPage: number;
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