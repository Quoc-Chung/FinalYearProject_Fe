import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { API_BASE_URL } from "../../../constants";

export function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error("Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.", {
        position: "top-right",
      });
    }
  }, [token]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      toast.error("Link đặt lại mật khẩu không hợp lệ.", { position: "top-right" });
      return;
    }

    if (!password.trim()) {
      toast.error("Vui lòng nhập mật khẩu mới", { position: "top-right" });
      return;
    }

    if (password.length < 6) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự", { position: "top-right" });
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp", { position: "top-right" });
      return;
    }

    setIsLoading(true);
    try {
     const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          newPassword: password,
          confirmPassword: confirmPassword,
        }),
      });

      const result = await response.json();

      if (result.status?.code === "200") {
        setIsSuccess(true);
        toast.success("Đặt lại mật khẩu thành công!", { position: "top-right" });
      } else {
        throw new Error(result.status?.message || "Đặt lại mật khẩu thất bại");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Đã xảy ra lỗi";
      toast.error(errorMessage, { position: "top-right" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="w-full max-w-md rounded-3xl border border-zinc-200/50 bg-white/95 p-6 shadow-xl backdrop-blur-sm dark:border-zinc-700/50 dark:bg-zinc-900/95">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 rounded-full bg-pink-500/10 p-4">
            <ShieldCheck className="size-10 text-pink-500 dark:text-pink-400" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Link không hợp lệ</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.
          </p>
          <a
            href="/sign-in"
            className="mt-4 text-sm font-semibold text-pink-500 hover:text-pink-600 dark:text-pink-400 dark:hover:text-pink-300"
          >
            Quay về đăng nhập
          </a>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="w-full max-w-md rounded-3xl border border-zinc-200/50 bg-white/95 p-6 shadow-xl backdrop-blur-sm dark:border-zinc-700/50 dark:bg-zinc-900/95">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 rounded-full bg-pink-500/10 p-4">
            <ShieldCheck className="size-10 text-pink-500 dark:text-pink-400" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Thành công!</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Mật khẩu của bạn đã được đặt lại thành công.
          </p>
          <a
            href="/sign-in"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Đăng nhập ngay
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-200/50 bg-white/95 p-6 shadow-xl backdrop-blur-sm dark:border-zinc-700/50 dark:bg-zinc-900/95">
      <p className="text-sm font-semibold text-pink-500 dark:text-pink-400">Đặt lại mật khẩu</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Tạo mật khẩu mới
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Nhập mật khẩu mới cho tài khoản của bạn
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Mật khẩu mới</span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Nhập mật khẩu mới"
              className="h-11 border-zinc-300 bg-white pr-10 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-400"
              disabled={isLoading}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Xác nhận mật khẩu</span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="h-11 border-zinc-300 bg-white pr-10 pl-9 text-zinc-900 placeholder:text-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-400"
              disabled={isLoading}
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </label>

        <Button
          type="submit"
          disabled={isLoading || !password || !confirmPassword}
          className="h-11 w-full bg-zinc-900 font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <Spinner className="size-4" />
              Đang xử lý...
            </span>
          ) : (
            "Đặt lại mật khẩu"
          )}
        </Button>
      </form>
    </div>
  );
}
