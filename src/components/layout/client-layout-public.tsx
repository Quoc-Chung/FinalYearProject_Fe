import { Outlet } from "react-router-dom";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";

export function ClientLayoutPublic() {
  return (
    <div className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />
      <Outlet />
    </div>
  );
}
