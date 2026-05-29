import { ThemeSection } from "@/components/client/profile/account-setting"
import { Skeleton } from "@/components/ui/skeleton"

export function AdminSettingsPage() {
  return (
    <main className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/95">
        <p className="text-xs uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-500">Thiết lập hệ thống</p>
        <h1 className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100">Cài đặt</h1>
        <p className="mt-1 text-sm text-zinc-600 font-medium dark:text-zinc-400">
          Quản lý cài đặt giao diện và hệ thống.
        </p>
      </div>
      <ThemeSection />
    </main>
  )
}
