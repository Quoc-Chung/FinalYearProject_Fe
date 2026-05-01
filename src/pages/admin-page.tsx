import { AdminHeader } from "@/components/admin/common/admin-header"
import { AdminDashboard } from "@/components/admin/dashboard/admin-dashboard"
import { LeftSidebarAdmin } from "@/components/layout/left-sidebar-admin"

export function AdminPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebarAdmin />
      <div className="flex flex-1 flex-col">
        <AdminHeader />
        <main className="no-scrollbar mx-auto w-full max-w-[1380px] flex-1 overflow-y-auto px-4 py-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-100">Tổng quan</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Chào mừng bạn quay trở lại, đây là báo cáo tổng quan của hệ thống
            </p>
          </div>
          <AdminDashboard />
        </main>
      </div>
    </div>
  )
}
