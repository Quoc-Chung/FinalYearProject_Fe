import { useAppDispatch } from "../store";
import { logout, clearAuth } from "@/store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { persistor } from "@/store/store";
export function useLogout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
    } catch {

    } finally {
      dispatch(clearAuth());
      await persistor.purge();

      toast.success("Đăng xuất thành công", { position: "top-right" });
      setTimeout(() => navigate("/sign-in", { replace: true }), 100);
    }
  };

  return handleLogout;
}