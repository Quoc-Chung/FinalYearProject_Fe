import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  alarm,
  analytics,
  autoReply,
  brandImage,
  dashboard,
  licensing,
  log,
  logistic,
  logout,
  machineLearning,
  marketSegment,
  programmer,
  settings,
  shield,
} from "@/assets/left-sidebar-admin";
import { SidebarIcon } from "@/components/admin/common/side-bar-icon";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { technologicalAdvancement } from "@/assets/logo";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
type MenuItem = {
  iconSrc: string;
  label: string;
  path: string;
  badge?: string | number;
  badgeType?: "red" | "amber" | "emerald";
};

type MenuGroup = {
  title: string;
  items: MenuItem[];
};

const menuGroups: MenuGroup[] = [
  {
    title: "Tổng quan",
    items: [{ iconSrc: dashboard, label: "Dashboard", path: "/admin/dashboard" }],
  },
  {
    title: "Kiểm duyệt",
    items: [
      {
        iconSrc: shield,
        label: "Duyệt bài đăng",
        path: "/admin/pending",
        badge: 5,
        badgeType: "red",
      },
      {
        iconSrc: shield,
        label: "Xử lý báo cáo",
        path: "/admin/resolve-reports",
        badge: 12,
        badgeType: "red",

      }, 
      {
        iconSrc: autoReply,
        label: "Phản hồi tin nhắn",
        path: "/admin/messages",
      },
    ],
  },
  {
    title: "Quản lý",
    items: [
      { iconSrc: marketSegment, label: "Người dùng", path: "/admin/users" },
      {
        iconSrc: licensing,
        label: "Danh mục bài viết",
        path: "/admin/categories",
      },
      { iconSrc: brandImage, label: "Thương hiệu", path: "/admin/brands" },
      { iconSrc: logistic, label: "Bài đăng", path: "/admin/posts" },
    ],
  },
  {
    title: "Hệ thống",
    items: [
      { iconSrc: programmer, label: "Xuất báo cáo", path: "/admin/reports" },
      // { iconSrc: analytics, label: "Thống kê danh mục", path: "/admin/report-categories" },
    ],
  },
];

const bottomItems: MenuItem[] = [
  { iconSrc: settings, label: "Cài đặt", path: "/admin/settings" },
  { iconSrc: logout, label: "Đăng xuất", path: "/logout" },
];

function SectionTitle({ title }: { title: string }) {
  return (
    <p className="mb-2 px-2 text-[11px] font-semibold tracking-[0.08em] text-zinc-500 uppercase">
      {title}
    </p>
  );
}

function SidebarLink({
  iconSrc,
  label,
  active,
  badge,
  badgeType,
  onClick,
}: {
  iconSrc: string;
  label: string;
  active: boolean;
  badge?: string | number;
  badgeType?: "red" | "amber" | "emerald";
  onClick?: () => void;
}) {
  const badgeColor =
    badgeType === "red"
      ? "bg-red-500/20 text-red-600 dark:bg-red-500/20 dark:text-red-400"
      : badgeType === "amber"
        ? "bg-amber-500/20 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
        : "bg-emerald-500/20 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400";

  return (
    <button
      className={[
        "group flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition-colors",
        active
          ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-800 dark:text-zinc-100"
          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100",
      ].join(" ")}
      type="button"
      onClick={onClick}
    >
      <SidebarIcon src={iconSrc} alt={label} />
      <span className="flex-1 truncate">{label}</span>
      {badge != null && (
        <span
          className={[
            "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold",
            active ? "bg-white/20 text-white dark:bg-white/20 dark:text-white" : badgeColor,
          ].join(" ")}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

export function LeftSidebarAdmin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const isActive = (path: string) => {
    const currentPath = location.pathname;
    // Exact match
    if (currentPath === path) return true;
    // For /admin/posts, also match /admin/posts/pending
    if (currentPath.startsWith(path + "/")) return true;
    return false;
  };

  return (
    <aside className="no-scrollbar sticky top-0 flex h-screen w-[300px] shrink-0 flex-col overflow-y-auto rounded-2xl bg-white px-3 pt-3 pb-3 dark:bg-black">
      {/* Logo */}
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-zinc-100 p-3 dark:bg-zinc-900">
        <div>
          <Avatar className="h-9 w-9 rounded-full bg-zinc-200 dark:bg-zinc-700">
            <AvatarImage src={technologicalAdvancement} alt="TechCycle Logo" />
            <AvatarFallback className="bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-100">TC</AvatarFallback>
          </Avatar>
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            TechCycle
          </p>
          <p className="truncate text-[11px] text-emerald-600 dark:text-emerald-400">Quản trị viên</p>
        </div>
      </div>

      {/* Menu groups */}
      <div className="flex-1 space-y-4">
        {menuGroups.map((group) => (
          <div key={group.title}>
            <SectionTitle title={group.title} />
            <div className="space-y-1">
              {group.items.map((item) => (
                <SidebarLink
                  key={item.label}
                  iconSrc={item.iconSrc}
                  label={item.label}
                  active={isActive(item.path)}
                  badge={item.badge}
                  badgeType={item.badgeType}
                  onClick={() => navigate(item.path)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom */}
      <div className="mt-4 border-t border-zinc-200 pt-3 space-y-1 dark:border-zinc-800">
        {bottomItems.map((item) => (
          <SidebarLink
            key={item.label}
            iconSrc={item.iconSrc}
            label={item.label}
            active={isActive(item.path)}
            onClick={() =>
              item.label === "Đăng xuất"
                ? setIsLogoutDialogOpen(true)
                : navigate(item.path)
            }
          />
        ))}
      </div>

      {/* Logout Dialog */}
      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="max-w-sm border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-zinc-900 dark:text-zinc-100">
              Xác nhận đăng xuất
            </DialogTitle>
            <DialogDescription className="text-zinc-600 dark:text-zinc-400">
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản admin không?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 gap-2">
            <Button
              variant="outline"
              className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              onClick={() => setIsLogoutDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setIsLogoutDialogOpen(false);
                console.log("Đăng xuất");
              }}
            >
              Đăng xuất
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside >
  );
}
