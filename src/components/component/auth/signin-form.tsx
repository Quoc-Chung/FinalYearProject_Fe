import { Eye, EyeOff, KeyRound, Mail } from "lucide-react"
import { useMemo, useState } from "react"
import type { FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DEMO_EMAIL, DEMO_PASSWORD, signInWithEmailPassword } from "@/lib/mock-auth"

export function SigninForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showForgotHint, setShowForgotHint] = useState(false)

  const canSubmit = useMemo(
    () => email.trim().length > 0 && password.trim().length > 0 && !isSubmitting,
    [email, password, isSubmitting]
  )

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setShowForgotHint(false)
    setIsSubmitting(true)

    await new Promise((resolve) => setTimeout(resolve, 350))
    const user = signInWithEmailPassword(email, password)

    if (!user) {
      setError(
        "Dang nhap that bai. Thu tai khoan demo: tuquocchung@gmail.com / 123456"
      )
      setIsSubmitting(false)
      return
    }

    navigate("/")
  }

  const handleGoogleSignIn = () => {
    setEmail(DEMO_EMAIL)
    setPassword(DEMO_PASSWORD)
    setError("")
  }

  return (
    <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 backdrop-blur">
      <p className="text-sm font-medium text-emerald-300">Welcome back</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-50">
        Dang nhap tai khoan
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        Su dung email va mat khau de vao he thong TechMarket.
      </p>

      <Button
        type="button"
        variant="outline"
        className="mt-5 h-11 w-full justify-center gap-2 border-zinc-700 bg-zinc-950 text-zinc-100 hover:bg-zinc-800"
        onClick={handleGoogleSignIn}
      >
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-900">
          G
        </span>
        Dang nhap voi Google
      </Button>

      <div className="my-5 flex items-center gap-3 text-xs text-zinc-500">
        <span className="h-px flex-1 bg-zinc-800" />
        Hoac tiep tuc voi email
        <span className="h-px flex-1 bg-zinc-800" />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-300">Email</span>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tuquocchung@gmail.com"
              className="h-11 border-zinc-700 bg-zinc-950 pl-9 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-zinc-300">Password</span>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="123456"
              className="h-11 border-zinc-700 bg-zinc-950 pr-10 pl-9 text-zinc-100 placeholder:text-zinc-500"
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </label>

        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            className="text-zinc-400 hover:text-zinc-200"
            onClick={() => setShowForgotHint((prev) => !prev)}
          >
            Quen mat khau?
          </button>
          <span className="text-zinc-500">Mock auth mode</span>
        </div>

        {showForgotHint ? (
          <p className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300">
            Demo hint: dung {DEMO_EMAIL} / {DEMO_PASSWORD}
          </p>
        ) : null}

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
          {isSubmitting ? "Dang xu ly..." : "Dang nhap"}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-zinc-400">
        Chua co tai khoan?
        <Link to="/sign-up" className="ml-1 font-semibold text-emerald-300 hover:text-emerald-200">
          Dang ky ngay
        </Link>
      </p>
    </div>
  )
}
