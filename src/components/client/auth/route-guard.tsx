import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "@/store/index";
import { isAdminUser } from "@/utils/auth/auth";
import { toast } from "sonner";
import { saveAuthRedirect } from "@/utils/auth/auth-redirect";
import { store } from "@/store/store";

export function ProtectedRoute() {
  const location = useLocation();

  // Check auth state directly from store to avoid selector timing issues
  const authState = store.getState().auth;
  const isAuthenticated = authState.isAuthenticated && !!authState.accessToken;

  if (!isAuthenticated) {
    // Save redirect before navigating
    const redirectPath = location.pathname + location.search;
    saveAuthRedirect({
      type: "navigate",
      path: redirectPath,
    });
    console.log("[ProtectedRoute] Saving redirect:", redirectPath);
    toast.error("Vui lòng đăng nhập để xem chi tiết sản phẩm");
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  if (isAdminUser(authState.user)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  if (isAuthenticated) {
    if (isAdminUser(user)) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />
  }

  if (!isAdminUser(user)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export function PublicRoute() {
  const location = useLocation();

  // Check auth state for admin redirect
  const authState = store.getState().auth;
  const isAuthenticated = authState.isAuthenticated && !!authState.accessToken;

  // If admin is authenticated and accessing public pages, redirect to admin dashboard
  if (isAuthenticated && isAdminUser(authState.user)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Outlet />;
}