import { AuthHero } from "@/components/client/auth/auth-hero"
import { ForgotPasswordForm } from "@/components/client/auth/forgot-password-form"

export function ForgotPasswordPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] items-center px-4 py-6 lg:py-8">
      <div className="flex w-full overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <section className="flex w-full items-center justify-center p-8 lg:w-[40%]">
          <div className="w-full max-w-[400px]">
            <ForgotPasswordForm />
          </div>
        </section>
        <section className="hidden w-[60%] lg:block">
          <AuthHero />
        </section>
      </div>
    </main>
  )
}
