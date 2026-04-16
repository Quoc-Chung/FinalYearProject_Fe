import { useMemo, useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function SignupForm() {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canSubmit = useMemo(() => {
    return (
      name.trim().length > 1 &&
      email.trim().length > 3 &&
      password.length >= 6 &&
      confirmPassword.length >= 6 &&
      !isSubmitting
    )
  }, [name, email, password, confirmPassword, isSubmitting])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Mat khau xac nhan khong trung khop.")
      return
    }

    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 450))

    navigate("/sign-in", {
      state: {
        message:
          "Dang ky thanh cong (mock). Hay dang nhap bang tai khoan demo: tuquocchung@gmail.com / 123456",
      },
    })
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 backdrop-blur">
      <p className="text-sm font-medium text-emerald-300">Create account</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-50">
        Tao tai khoan moi
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        Dang ky nhanh de bat dau dang bai, chat va mua ban.
      </p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-300">Ho va ten</span>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Tu Quoc Chung"
            className="h-11 border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-300">Email</span>
          <Input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ban@example.com"
            className="h-11 border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-300">Mat khau</span>
          <Input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Toi thieu 6 ky tu"
            className="h-11 border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-300">Xac nhan mat khau</span>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Nhap lai mat khau"
            className="h-11 border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
          />
        </label>

        {error ? (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
        >
          {isSubmitting ? "Dang tao tai khoan..." : "Dang ky"}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-zinc-400">
        Da co tai khoan?
        <Link to="/sign-in" className="ml-1 font-semibold text-emerald-300 hover:text-emerald-200">
          Dang nhap
        </Link>
      </p>
    </div>
  )
}
