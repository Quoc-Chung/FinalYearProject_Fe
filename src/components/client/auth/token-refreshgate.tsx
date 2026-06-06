import { useEffect, useRef, useState } from "react";
import { refreshTokenApi } from "@/api/auth/authAPI";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { setTokens, clearAuth } from "@/store/slices/authSlice";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function TokenRefreshGate({ children }: Props) {
  const dispatch = useAppDispatch();

  const { isAuthenticated, accessToken, user } = useAppSelector(
    (state) => state.auth
  );

  const [isReady, setIsReady] = useState(false);
  const hasTried = useRef(false);

  useEffect(() => {
    const tryRefresh = async () => {
      if (hasTried.current) return;
      hasTried.current = true;

      // Chỉ refresh khi đã đăng nhập và có user từ persist
      const hasPersistedAuth = isAuthenticated && user;
      
      if (!hasPersistedAuth) {
        setIsReady(true);
        return;
      }

      if (accessToken) {
        setIsReady(true);
        return;
      }

      try {
        const data = await refreshTokenApi();

        dispatch(
          setTokens({
            accessToken: data.accessToken,
            user: data.user,
          })
        );
      } catch {
        dispatch(clearAuth());
      } finally {
        setIsReady(true);
      }
    };

    tryRefresh();
  }, [isAuthenticated, accessToken, user, dispatch]);

  if (!isReady) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-emerald-500 dark:border-zinc-700 dark:border-t-emerald-400" />
          <p className="text-xs text-zinc-600 dark:text-zinc-500">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}