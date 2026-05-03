// src/pages/social-callback-page.tsx
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "@/store";
import { setTokens } from "@/store/slices/authSlice";
import { persistor } from "@/store/store";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

export function SocialCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const accessToken = searchParams.get("accessToken");
    const userRaw = searchParams.get("user");

    if (!accessToken || !userRaw) {
      toast.error("Đăng nhập thất bại");
      navigate("/sign-in", { replace: true });
      return;
    }

    try {
      const user = JSON.parse(decodeURIComponent(userRaw));
      dispatch(setTokens({ accessToken, user }));

      persistor.persist();
        toast.success("Đăng nhập thành công!");
        navigate("/", { replace: true });
    } catch {
      toast.error("Đăng nhập thất bại");
      navigate("/sign-in", { replace: true });
    }
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950">
      <Spinner className="size-8 text-zinc-400" />
    </div>
  );
}