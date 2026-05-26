import { AdminHeader } from "@/components/admin/common/admin-header"
import { LeftSidebarAdmin } from "@/components/layout/left-sidebar-admin"
import BrandManagement from "@/components/admin/branch/brand-management"

export function AdminBrandManagementPage() {
  return (
    <div className="flex w-full gap-1 px-1 py-4">
      <LeftSidebarAdmin />
      <div className="flex flex-1 flex-col">
        <AdminHeader />
        <main className="no-scrollbar flex-1 overflow-y-auto px-4 py-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-100">Tổng quan</h2>
            <p className="mt-1 text-sm text-zinc-400">
               Trang quản lý thương hiệu
            </p>
          </div>
          <BrandManagement />
        </main>
      </div>
    </div>
  )
}
