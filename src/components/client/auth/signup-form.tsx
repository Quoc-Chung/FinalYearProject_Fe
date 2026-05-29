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

export function SignupForm() {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.auth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const canSubmit = useMemo(() => {
    const isValidName = name.trim().length >= 2;

    const isValidEmail = /^\S+@\S+\.\S+$/.test(email);

    const isValidPassword =
      password.length >= 6 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) && 
      /\d/.test(password); 

    const isMatchPassword = password === confirmPassword;

    return (
      isValidName &&
      isValidEmail &&
      isValidPassword &&
      isMatchPassword &&
      !isLoading
    );
  }, [name, email, password, confirmPassword, isLoading]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(clearError());

    if (password !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không trùng khớp.", {
        position: "top-right",
      });
      return;
    }

    try {
      await dispatch(
        register({ email, fullName: name, password, confirmPassword }),
      ).unwrap();

      toast.success("Đăng ký thành công!", { position: "top-right" });
      navigate(`/sign-in?email=${encodeURIComponent(email)}`, { replace: true });
    } catch (err) {
      const errorMessage = err as string;
      toast.error(errorMessage, { position: "top-right" });
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white/80 p-6 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80">
      <p className="text-sm font-medium text-emerald-600 dark:text-emerald-300">Create account</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        Tạo tài khoản mới
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Đăng ký nhanh để bắt đầu đăng bài, chat và mua bán.
      </p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Họ và tên</span>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nhập họ và tên của bạn"
            className="h-11 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Email</span>
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Nhập email của bạn..."
            className="h-11 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Mật khẩu</span>
          <Input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Nhập mật khẩu của bạn..."
            className="h-11 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Xác nhận mật khẩu
          </span>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Nhập lại mật khẩu vừa tạo"
            className="h-11 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </label>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 w-full bg-zinc-900 text-zinc-100 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {isLoading ? "Đang tạo tài khoản..." : "Đăng ký"}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-zinc-600 dark:text-zinc-400">
        Đã có tài khoản?
        <Link
          to="/sign-in"
          className="ml-1 font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-300 dark:hover:text-emerald-200"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
