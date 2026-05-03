import { AuthHero } from "@/components/client/auth/auth-hero"
import { ForgotPasswordForm } from "@/components/client/auth/forgot-password-form"

export function ForgotPasswordPage() {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-[1200px] grid-cols-1 items-center gap-6 px-4 py-6 lg:grid-cols-[440px_minmax(0,620px)] lg:justify-center lg:py-8">
      <section className="flex items-center">
        <ForgotPasswordForm />
      </section>
      <AuthHero />
    </main>
  )
}
