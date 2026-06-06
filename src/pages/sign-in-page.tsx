import { useLocation } from "react-router-dom"
import { AuthHero } from "@/components/client/auth/auth-hero"
import { SigninForm } from "@/components/client/auth/signin-form"

type SignInLocationState = {
  message?: string
}

export function SignInPage() {
  const location = useLocation()
  const state = location.state as SignInLocationState | null

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] items-center px-4 py-6 lg:py-8">
      <div className="flex w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <section className="flex w-full items-center justify-center p-8 lg:w-[40%]">
          <div className="w-full max-w-[400px]">
            {state?.message ? (
              <p className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                {state.message}
              </p>
            ) : null}
            <SigninForm />
          </div>
        </section>
        <section className="hidden w-[60%] lg:block">
          <AuthHero />
        </section>
      </div>
    </main>
  )
}
