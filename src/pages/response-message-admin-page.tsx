import { AdminHeader } from "@/components/admin/common/admin-header";
import { LeftSidebarAdmin } from "@/components/layout/left-sidebar-admin";
import { AdminResponseChat } from "@/components/admin/chat/admin-response-chat";

export function ResponseMessageAdminPage() {
  return (
    <div className="flex w-full gap-1 px-1 py-4">
      <LeftSidebarAdmin />
      <div className="flex flex-1 flex-col">
        <AdminHeader />
        <main className="no-scrollbar flex-1 overflow-y-auto px-4 py-6">
          <AdminResponseChat />
        </main>
      </div>
    </div>
  );
}
