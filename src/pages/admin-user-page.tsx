import { AdminHeader } from "@/components/admin/common/admin-header"
import { LeftSidebarAdmin } from "@/components/layout/left-sidebar-admin"
import UserManagement from "@/components/admin/user/user-management"
export function AdminUserManagementPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebarAdmin />
      <div className="flex flex-1 flex-col">
        <AdminHeader />
        <main className="no-scrollbar mx-auto w-full max-w-[1380px] flex-1 overflow-y-auto px-4 py-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-100">Tổng quan</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Trang quản lý người dùng
            </p>
          </div>
          <UserManagement />
        </main>
      </div>
    </div>
  )
}
