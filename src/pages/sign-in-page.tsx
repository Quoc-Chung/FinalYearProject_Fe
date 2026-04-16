import { useLocation } from "react-router-dom"
import { AuthHero } from "@/components/component/auth/auth-hero"
import { SigninForm } from "@/components/component/auth/signin-form"

type SignInLocationState = {
  message?: string
}

export function SignInPage() {
  const location = useLocation()
  const state = location.state as SignInLocationState | null

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-[1200px] grid-cols-1 items-center gap-6 px-4 py-6 lg:grid-cols-[440px_minmax(0,620px)] lg:justify-center lg:py-8">
      <section className="flex items-center">
        <div className="w-full">
          {state?.message ? (
            <p className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {state.message}
            </p>
          ) : null}
          <SigninForm />
        </div>
      </section>
      <AuthHero />
    </main>
  )
}
