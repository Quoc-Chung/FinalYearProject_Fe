import { Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { login, clearError } from "@/store/slices/authSlice";
import { getSocialLoginUrl } from "@/api/auth/authAPI";
import { isAdminUser } from "@/utils/auth/auth";

export function SigninForm() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isLoading } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState(() => searchParams.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const stateMessage = location.state?.message as string | undefined;

  const canSubmit = useMemo(() => {
    return (
      /^\S+@\S+\.\S+$/.test(email) &&
      password.length >= 6 &&
      !isLoading
    );
  }, [email, password, isLoading]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(clearError());

    try {
      const result = await dispatch(login({ email, password })).unwrap();
      toast.success("Đăng nhập thành công!", { position: "top-right" });

      if (isAdminUser(result.user)) {
        navigate("/admin/dashboard", { replace: true })
      } else {
        navigate("/", { replace: true })
      }
    } catch (err) {
      const errorMessage = err as string;
      toast.error(errorMessage, { position: "top-right" });
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white/80 p-6 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
      <p className="text-sm font-medium text-emerald-600 dark:text-emerald-300">Welcome back</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Đăng nhập tài khoản
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Sử dụng email và mật khẩu để vào hệ thống TechCycle.
      </p>

      {stateMessage && (
        <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          {stateMessage}
        </div>
      )}

      <div className="flex w-full gap-5">
        <Button
          type="button"
          variant="outline"
          className="mt-5 h-11 w-[48%] justify-center gap-1 border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          onClick={async () => {
            try {
              const url = await getSocialLoginUrl("google");
              window.location.href = url;
            } catch (err) {
              toast.error("Không lấy được link Google login");
            }
          }}
        >
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-900 dark:bg-zinc-700 dark:text-zinc-200">
            G
          </span>
          Google
        </Button>
        <Button
          type="button"
          variant="outline"
          className="mt-5 h-11 w-[48%] justify-center gap-1 border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          onClick={async () => {
            try {
              const url = await getSocialLoginUrl("facebook");
              window.location.href = url;
            } catch (err) {
              toast.error("Không lấy được link Facebook login");
            }
          }}
        >
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-900 dark:bg-zinc-700 dark:text-zinc-200">
            F
          </span>
          Facebook
        </Button>
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-500">
        <span className="h-px flex-1 bg-zinc-300 dark:bg-zinc-800" />
        Hoặc tiếp tục với email
        <span className="h-px flex-1 bg-zinc-300 dark:bg-zinc-800" />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Email</span>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Nhập email của bạn..."
              className="h-11 border-zinc-300 bg-white pl-9 text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Mật khẩu</span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Nhập mật khẩu"
              className="h-11 border-zinc-300 bg-white pr-10 pl-9 text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </label>

        <div className="flex items-center justify-end text-xs">
          <Link
            to="/forgot-password"
            className="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 w-full bg-zinc-900 text-zinc-100 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isLoading ? "Đang xử lý..." : "Đăng nhập"}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-zinc-600 dark:text-zinc-400">
        Chưa có tài khoản?
        <Link
          to="/sign-up"
          className="ml-1 font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-300 dark:hover:text-emerald-200"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
