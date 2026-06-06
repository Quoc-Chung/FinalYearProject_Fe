import { AdminDashboard } from "@/components/admin/dashboard/admin-dashboard"

export function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Tổng quan</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Chào mừng bạn quay trở lại, đây là báo cáo tổng quan của hệ thống
        </p>
      </div>
      <AdminDashboard />
    </div>
  )
}
