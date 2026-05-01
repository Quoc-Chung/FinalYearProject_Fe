import { useAppDispatch } from "../store";
import { logout } from "@/store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { persistor } from "@/store/store";

export function useLogout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      await persistor.purge();
    } catch {
      // ignore
    } finally {
      await persistor.purge();
      toast.success("Đăng xuất thành công", { position: "top-right" });
      navigate("/sign-in", { replace: true });
    }
  };

  return handleLogout;
}
