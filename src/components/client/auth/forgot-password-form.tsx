import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/store";
import { forgotPassword } from "@/store/slices/authSlice";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.auth);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim()) {
      toast.error("Vui lòng nhập email", { position: "top-right" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Email không hợp lệ", { position: "top-right" });
      return;
    }

    try {
      await dispatch(forgotPassword({ email })).unwrap();
      toast.success("Đã gửi email đặt lại mật khẩu. Vui lòng kiểm tra hộp thư của bạn.", {
        position: "top-right",
      });
      setEmail("");
    } catch (err) {
      const errorMessage = err as string;
      toast.error(errorMessage, { position: "top-right" });
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 backdrop-blur">
      <p className="text-sm font-medium text-emerald-300">Quên mật khẩu</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-50">
        Quên mật khẩu
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        Nhập email đã đăng ký để lấy lại mật khẩu
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-300">Email</span>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Nhập email của bạn..."
              className="h-11 border-zinc-700 bg-zinc-950 pl-9 text-zinc-100 placeholder:text-zinc-500"
              disabled={isLoading}
            />
          </div>
        </label>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "Đang gửi..." : "Gửi"}
        </Button>

        <p className="text-center text-sm text-zinc-400">
          Bạn đã nhớ mật khẩu?{" "}
          <Link
            to="/sign-in"
            className="font-semibold text-emerald-400 hover:text-emerald-300"
          >
            Đăng nhập
          </Link>
        </p>
      </form>
    </div>
  );
}
