import { AuthHero } from "@/components/client/auth/auth-hero"
import { ResetPasswordForm } from "@/components/client/auth/reset-password-form"

export function ResetPasswordPage() {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-[1200px] grid-cols-1 items-center gap-6 px-4 py-6 lg:grid-cols-[440px_minmax(0,620px)] lg:justify-center lg:py-8">
      <section className="flex items-center">
        <ResetPasswordForm />
      </section>
      <AuthHero />
    </main>
  )
}
