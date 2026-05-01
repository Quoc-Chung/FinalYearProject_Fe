import { store } from "@/store/store";
import { clearAuth, setTokens } from "@/store/slices/authSlice";
import type { User } from "@/types/auth";

export const getStore = () => store;
export const dispatchAuthAction = {
  setTokens: (payload: { accessToken: string; user: User }) =>
    store.dispatch(setTokens(payload)),
  clearAuth: () => store.dispatch(clearAuth()),
};
