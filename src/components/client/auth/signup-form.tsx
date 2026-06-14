import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { register } from "@/store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { clearError } from "@/store/slices/authSlice";
import { Eye, EyeOff, KeyRound, Mail, User } from "lucide-react";

export function SignupForm() {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  // ── Validators ──────────────────────────────────────────────────────────────

  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError("Họ và tên không được để trống");
    } else if (value.trim().length < 2) {
      setNameError("Họ và tên phải có ít nhất 2 ký tự");
    } else {
      setNameError("");
    }
  };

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

  const validateConfirmPassword = (value: string, pw = password) => {
    if (!value) {
      setConfirmPasswordError("Vui lòng xác nhận mật khẩu");
    } else if (value !== pw) {
      setConfirmPasswordError("Mật khẩu xác nhận không trùng khớp");
    } else {
      setConfirmPasswordError("");
    }
  };

  // ── Password strength ───────────────────────────────────────────────────────

  const passwordChecks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
  ];
  const strengthCount = passwordChecks.filter(Boolean).length;
  const strengthLabel =
    strengthCount <= 2 ? "Yếu" : strengthCount <= 3 ? "Trung bình" : strengthCount === 4 ? "Khá" : "Mạnh";
  const strengthColor =
    strengthCount <= 2
      ? "bg-red-500"
      : strengthCount <= 3
        ? "bg-amber-500"
        : strengthCount === 4
          ? "bg-blue-500"
          : "bg-emerald-500";
  const strengthTextColor =
    strengthCount <= 2
      ? "text-red-500"
      : strengthCount <= 3
        ? "text-amber-500"
        : strengthCount === 4
          ? "text-blue-500"
          : "text-emerald-500";

  // ── canSubmit ───────────────────────────────────────────────────────────────

  const canSubmit = useMemo(() => {
    return (
      name.trim().length >= 2 &&
      /^\S+@\S+\.\S+$/.test(email) &&
      !emailError &&
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) &&
      !passwordError &&
      password === confirmPassword &&
      !isLoading
    );
  }, [name, email, emailError, password, passwordError, confirmPassword, isLoading]);

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(clearError());

    // Validate all before submit
    validateName(name);
    validateEmail(email);
    validatePassword(password);
    validateConfirmPassword(confirmPassword);

    if (!canSubmit) return;

    try {
      await dispatch(
        register({ email, fullName: name, password, confirmPassword }),
      ).unwrap();

      toast.success("Đăng ký thành công!", { position: "top-right" });
      navigate(`/sign-in?email=${encodeURIComponent(email)}`, { replace: true });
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
      } catch {}
      toast.error(errorMessage, { position: "top-right" });
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-200/50 bg-white/95 p-6 shadow-xl backdrop-blur-sm dark:border-zinc-700/50 dark:bg-zinc-900/95">
      <p className="text-sm font-semibold text-pink-500 dark:text-pink-400">Create account</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Tạo tài khoản mới
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Đăng ký nhanh để bắt đầu đăng bài, chat và mua bán.
      </p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        {/* Họ và tên */}
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Họ và tên</span>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) validateName(e.target.value);
              }}
              onBlur={(e) => validateName(e.target.value)}
              placeholder="Nhập họ và tên của bạn"
              className={`h-11 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400 ${
                nameError
                  ? "border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-500/10"
                  : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800"
              }`}
            />
          </div>
          {nameError && (
            <p className="text-xs text-red-500 dark:text-red-400">{nameError}</p>
          )}
        </label>

        {/* Email */}
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Email</span>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) validateEmail(e.target.value);
              }}
              onBlur={(e) => validateEmail(e.target.value)}
              placeholder="Nhập email của bạn..."
              className={`h-11 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400 ${
                emailError
                  ? "border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-500/10"
                  : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800"
              }`}
            />
          </div>
          {emailError && (
            <p className="text-xs text-red-500 dark:text-red-400">{emailError}</p>
          )}
        </label>

        {/* Mật khẩu */}
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Mật khẩu</span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) validatePassword(e.target.value);
                if (confirmPassword) validateConfirmPassword(confirmPassword, e.target.value);
              }}
              onBlur={(e) => validatePassword(e.target.value)}
              placeholder="Nhập mật khẩu của bạn..."
              className={`h-11 pr-10 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400 ${
                passwordError
                  ? "border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-500/10"
                  : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800"
              }`}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              onClick={() => setShowPassword((p) => !p)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {passwordError && (
            <p className="text-xs text-red-500 dark:text-red-400">{passwordError}</p>
          )}
        </label>

        {/* Xác nhận mật khẩu */}
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Xác nhận mật khẩu
          </span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (confirmPasswordError) validateConfirmPassword(e.target.value);
              }}
              onBlur={(e) => validateConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu vừa tạo"
              className={`h-11 pr-10 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-400 ${
                confirmPasswordError
                  ? "border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-500/10"
                  : confirmPassword && !confirmPasswordError
                    ? "border-emerald-400 bg-emerald-50 dark:border-emerald-500/60 dark:bg-emerald-500/10"
                    : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800"
              }`}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              onClick={() => setShowConfirmPassword((p) => !p)}
            >
              {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {confirmPasswordError && (
            <p className="text-xs text-red-500 dark:text-red-400">{confirmPasswordError}</p>
          )}
          {confirmPassword && !confirmPasswordError && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">Mật khẩu trùng khớp</p>
          )}
        </label>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 w-full bg-zinc-900 font-semibold text-zinc-100 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isLoading ? "Đang tạo tài khoản..." : "Đăng ký"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Đã có tài khoản?
        <Link
          to="/sign-in"
          className="ml-1 font-bold text-pink-500 hover:text-pink-600 dark:text-pink-400 dark:hover:text-pink-300"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}