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
import { getAuthRedirect, clearAuthRedirect } from "@/utils/auth/auth-redirect";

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

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");


  const validateEmail = (value: string) => {
    if (!value) {
      setEmailError("Email không được để trống");
    } else if (!/^\S+@\S+\.\S+$/.test(value)) {
      setEmailError("Email không hợp lệ");
    } else {
      setEmailError("");
    }
  };

  const validatePassword = (value: string) => {
    if (!value) {
      setPasswordError("Mật khẩu không được để trống");
    } else if (value.length < 8) {
      setPasswordError("Mật khẩu phải có ít nhất 8 ký tự");
    } else if (!/[A-Z]/.test(value)) {
      setPasswordError("Mật khẩu phải có ít nhất 1 chữ hoa");
    } else if (!/[a-z]/.test(value)) {
      setPasswordError("Mật khẩu phải có ít nhất 1 chữ thường");
    } else if (!/[0-9]/.test(value)) {
      setPasswordError("Mật khẩu phải có ít nhất 1 chữ số");
    } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
      setPasswordError("Mật khẩu phải có ít nhất 1 ký tự đặc biệt");
    } else {
      setPasswordError("");
    }
  };

  const canSubmit = useMemo(() => {
    return (
      /^\S+@\S+\.\S+$/.test(email) &&
      !emailError &&
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) &&
      !isLoading
    );
  }, [email, emailError, password, isLoading]);


  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(clearError());

    try {
      const result = await dispatch(login({ email, password })).unwrap();
      toast.success("Đăng nhập thành công!", { position: "top-right" });

      // Check for saved redirect
      const redirectAction = getAuthRedirect();
      clearAuthRedirect();

      // Determine redirect path
      let redirectPath = "/";
      if (redirectAction?.type === "navigate" && redirectAction.path) {
        redirectPath = redirectAction.path;
      }

      console.log("[SigninForm] Redirect path:", redirectPath);

      if (isAdminUser(result.user)) {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      const errorMessage = err as string;

      try {
        const parsed = JSON.parse(errorMessage);
        if (parsed?.errors) {
          const firstError = Object.values(parsed.errors)[0] as string;
          toast.error(firstError, { position: "top-right" });
          return;
        }
        if (parsed?.message) {
          toast.error(parsed.message, { position: "top-right" });
          return;
        }
      } catch {
      }

      const normalizedMessage = errorMessage.toLowerCase();
      if (
        normalizedMessage.includes("incorrect") ||
        normalizedMessage.includes("wrong") ||
        normalizedMessage.includes("invalid") ||
        normalizedMessage.includes("password")
      ) {
        toast.error("Mật khẩu nhập sai! Vui lòng nhập lại.", { position: "top-right" });
      } else {
        toast.error(errorMessage, { position: "top-right" });
      }
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-200/50 bg-white/95 p-6 shadow-xl backdrop-blur-sm dark:border-zinc-700/50 dark:bg-zinc-900/95">
      <p className="text-sm font-semibold text-pink-500 dark:text-pink-400">Welcome back</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Đăng nhập tài khoản
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Sử dụng email và mật khẩu để vào Website TechCycle.
      </p>

      {stateMessage && (
        <div className="mt-4 rounded-lg border border-pink-500/30 bg-pink-50 px-3 py-2 text-xs text-pink-700 dark:border-pink-500/30 dark:bg-pink-500/10 dark:text-pink-300">
          {stateMessage}
        </div>
      )}

      <div className="flex w-full gap-5">
        <Button
          type="button"
          variant="outline"
          className="mt-5 h-11 w-[48%] justify-center gap-2 border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          onClick={async () => {
            try {
              const url = await getSocialLoginUrl("google");
              window.location.href = url;
            } catch (err) {
              toast.error("Không lấy được link Google login");
            }
          }}
        >
          <svg className="size-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Google
        </Button>
        <Button
          type="button"
          variant="outline"
          className="mt-5 h-11 w-[48%] justify-center gap-2 border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          onClick={async () => {
            try {
              const url = await getSocialLoginUrl("facebook");
              window.location.href = url;
            } catch (err) {
              toast.error("Không lấy được link Facebook login");
            }
          }}
        >
          <svg className="size-5" viewBox="0 0 24 24" fill="#1877F2">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          Facebook
        </Button>
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="h-px flex-1 bg-zinc-300 dark:bg-zinc-700" />
        Hoặc tiếp tục với email
        <span className="h-px flex-1 bg-zinc-300 dark:bg-zinc-700" />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Email</span>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailError) validateEmail(event.target.value);
              }}
              onBlur={(event) => validateEmail(event.target.value)}
              placeholder="Nhập email của bạn..."
              className={`h-11 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400 ${emailError
                ? "border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-500/10"
                : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800"
                }`}
            />
          </div>
          {emailError && (
            <p className="text-xs text-red-500 dark:text-red-400">{emailError}</p>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Mật khẩu</span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (passwordError) validatePassword(event.target.value);
              }}
              onBlur={(event) => validatePassword(event.target.value)}
              placeholder="Nhập mật khẩu"
              className={`h-11 pr-10 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400 ${passwordError
                  ? "border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-500/10"
                  : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800"
                }`}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {passwordError && (
            <p className="text-xs text-red-500 dark:text-red-400">{passwordError}</p>
          )}

        
        </label>

        <div className="flex items-center justify-end text-xs">
          <Link
            to="/forgot-password"
            className="font-semibold text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 w-full bg-zinc-900 font-semibold text-zinc-100 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isLoading ? "Đang xử lý..." : "Đăng nhập"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Chưa có tài khoản?
        <Link
          to="/sign-up"
          className="ml-1 font-bold text-pink-500 hover:text-pink-600 dark:text-pink-400 dark:hover:text-pink-300"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
