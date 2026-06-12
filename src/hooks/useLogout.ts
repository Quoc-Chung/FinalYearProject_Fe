import { useAppDispatch } from "../store";
import { logout, clearAuth } from "@/store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { persistor } from "@/store/store";
import { useRef } from "react";

export function useLogout(redirectPath: string = "/") {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isLoggingOutRef = useRef(false);

  const handleLogout = async () => {
    // Prevent multiple logout calls
    if (isLoggingOutRef.current) {
      return;
    }
    isLoggingOutRef.current = true;
    
    try {
      await dispatch(logout()).unwrap();
    } catch {

    } finally {
      dispatch(clearAuth());
      await persistor.purge();

      toast.success("Đăng xuất thành công", { 
        position: "top-right",
      });
      setTimeout(() => navigate(redirectPath, { replace: true }), 100);
    }
  };

  return handleLogout;
}