import { toast } from "sonner";
import { useNavigate, useLocation } from "react-router-dom";
import { useAppSelector } from "@/store/index";
import { useEffect, useCallback } from "react";

const AUTH_REDIRECT_KEY = "techcycle_auth_redirect";

type RedirectAction = {
  type: "navigate" | "api_call";
  path?: string;
  apiCall?: {
    endpoint: string;
    method: string;
    body?: unknown;
  };
  timestamp: number;
};

export function saveAuthRedirect(action: Omit<RedirectAction, "timestamp">) {
  const redirectAction: RedirectAction = {
    ...action,
    timestamp: Date.now(),
  };
  localStorage.setItem(AUTH_REDIRECT_KEY, JSON.stringify(redirectAction));
}

export function getAuthRedirect(): RedirectAction | null {
  try {
    const stored = localStorage.getItem(AUTH_REDIRECT_KEY);
    if (!stored) return null;
    
    const action: RedirectAction = JSON.parse(stored);
    // Expire after 5 minutes
    if (Date.now() - action.timestamp > 5 * 60 * 1000) {
      clearAuthRedirect();
      return null;
    }
    return action;
  } catch {
    clearAuthRedirect();
    return null;
  }
}

export function clearAuthRedirect() {
  localStorage.removeItem(AUTH_REDIRECT_KEY);
}

// Hook to process saved redirect after login
export function useAuthRedirectProcessor() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;

    const redirectAction = getAuthRedirect();
    if (!redirectAction) return;

    clearAuthRedirect();

    if (redirectAction.type === "navigate" && redirectAction.path) {
      // Navigate to the saved path (avoiding infinite loops)
      if (location.pathname !== redirectAction.path) {
        navigate(redirectAction.path, { replace: true });
      }
    }
  }, [isAuthenticated, navigate, location.pathname]);
}

// HOC / Hook for protected actions
export function requireAuth(options?: {
  redirectPath?: string;
  showToast?: boolean;
}) {
  return function <T extends (...args: unknown[]) => unknown>(
    originalFn: T
  ): (...args: Parameters<T>) => void {
    return function (this: unknown, ...args: Parameters<T>) {
      // This is a simplified version - actual implementation will be in components
      const isAuthenticated = checkAuthStatus();
      
      if (!isAuthenticated) {
        if (options?.showToast !== false) {
          toast.error("Vui lòng đăng nhập để thực hiện tác vụ này");
        }
        
        // Save current location/state to localStorage
        const currentPath = window.location.pathname + window.location.search;
        saveAuthRedirect({
          type: "navigate",
          path: currentPath,
        });
        
        // Redirect to sign-in
        window.location.href = "/sign-in";
        return;
      }
      
      return originalFn.apply(this, args);
    };
  };
}

function checkAuthStatus(): boolean {
  try {
    const stored = localStorage.getItem("persist:root");
    if (!stored) return false;
    
    const parsed = JSON.parse(stored);
    const auth = parsed.auth ? JSON.parse(parsed.auth) : null;
    return !!(auth?.isAuthenticated && auth?.user);
  } catch {
    return false;
  }
}

// Hook for checking auth status
export function useRequireAuth() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const requireAuthAction = useCallback(
    (options?: { redirectPath?: string; showToast?: boolean }) => {
      if (!isAuthenticated) {
        if (options?.showToast !== false) {
          toast.error("Vui lòng đăng nhập để thực hiện tác vụ này");
        }
        
        // Save current location/state to localStorage
        const currentPath = window.location.pathname + window.location.search;
        saveAuthRedirect({
          type: "navigate",
          path: options?.redirectPath || currentPath,
        });
        
        // Redirect to sign-in
        window.location.href = "/sign-in";
        return false;
      }
      return true;
    },
    [isAuthenticated]
  );

  return { isAuthenticated, requireAuthAction };
}
