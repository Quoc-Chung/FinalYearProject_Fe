import { AdminHeader } from "@/components/admin/common/admin-header"
import { LeftSidebarAdmin } from "@/components/layout/left-sidebar-admin"
import { PendingPostManagement } from "@/components/admin/post/pending-post-management"

export function AdminPendingPostPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1500px] px-2 py-4">
      <LeftSidebarAdmin />
      <div className="flex flex-1 flex-col">
        <AdminHeader />
        <main className="no-scrollbar mx-auto w-full max-w-[1500px] flex-1 overflow-y-auto  py-6">
          <PendingPostManagement />
        </main>
      </div>
    </div>
  )
}

