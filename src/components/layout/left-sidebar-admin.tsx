import { useNavigate, useLocation } from "react-router-dom"
import { useState, useRef, useEffect } from "react"
import {
  LayoutDashboard,
  BarChart3,
  ShieldCheck,
  AlertTriangle,
  Users,
  Bot,
  Download,
  Settings,
  LogOut,
  ShoppingBag,
  MessageSquare,
  FileText,
  Tag,
  Shield,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

type MenuItem = {
  icon: React.ElementType
  label: string
  path: string
  badge?: string | number
  badgeType?: "red" | "amber" | "emerald"
}

type MenuGroup = {
  title: string
  icon?: React.ElementType
  items: MenuItem[]
}

const menuGroups: MenuGroup[] = [
  {
    title: "Tổng quan",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", path: "/admin" }
    ],
  },
  {
    title: "Kiểm duyệt",
    items: [
      { icon: ShieldCheck, label: "Duyệt bài đăng", path: "/admin/moderation/posts", badge: 12, badgeType: "red" },
      { icon: AlertTriangle, label: "Báo cáo vi phạm", path: "/admin/moderation/reports", badge: 5, badgeType: "amber" },
      { icon: MessageSquare, label: "Phản hồi tin nhắn", path: "/admin/moderation/messages" },
    ],
  },
  {
    title: "Quản lý",
    items: [
      { icon: Users, label: "Người dùng", path: "/admin/users" },
      { icon: Tag, label: "Danh mục bài viết", path: "/admin/categories" },
      { icon: Shield, label: "Thương hiệu", path: "/admin/brands" },
      { icon: FileText, label: "Bài đăng", path: "/admin/posts" },
      { icon: Download, label: "Xuất dữ liệu", path: "/admin/export" },
    ],
  },
  {
    title: "Hệ thống",
    items: [
      { icon: Bot, label: "Cấu hình AI ngưỡng", path: "/admin/settings/ai" },
      { icon: FileText, label: "Nhật ký", path: "/admin/logs" },
      { icon: FileText, label: "Xuất báo cáo", path: "/admin/reports" },
    ],
  },
]

const bottomItems: MenuItem[] = [
  { icon: Settings, label: "Cài đặt", path: "/admin/settings" },
  { icon: LogOut, label: "Đăng xuất", path: "/logout" },
]

function MenuGroupSection({ group, activePath }: { group: MenuGroup; activePath: string }) {
  const navigate = useNavigate()

  return (
    <div>
      <div className="mb-1 flex items-center gap-2 px-2 py-1">
        {group.icon && (
          <group.icon className="size-3.5 text-zinc-500" />
        )}
        <p className="text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
          {group.title}
        </p>
      </div>
      <div className="space-y-0.5">
        {group.items.map((item) => {
          const Icon = item.icon
          const isItemActive = activePath === item.path
          const badgeColor =
            item.badgeType === "red"
              ? "bg-red-500/20 text-red-400"
              : item.badgeType === "amber"
                ? "bg-amber-500/20 text-amber-400"
                : "bg-emerald-500/20 text-emerald-400"

          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={[
                "group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-all",
                isItemActive
                  ? "bg-emerald-500 text-white"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
              ].join(" ")}
            >
              <Icon
                className={[
                  "size-4 shrink-0 transition-colors",
                  isItemActive ? "text-white" : "text-zinc-500 group-hover:text-zinc-300",
                ].join(" ")}
              />
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge ? (
                <span
                  className={[
                    "inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    isItemActive ? "bg-white/20 text-white" : badgeColor,
                  ].join(" ")}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function LeftSidebarAdmin() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <aside className="no-scrollbar sticky top-0 flex h-screen w-[240px] shrink-0 flex-col overflow-hidden bg-zinc-950 border-r border-zinc-800">
      {/* Logo */}
      <div className="border-b border-zinc-800 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/20">
            <ShoppingBag className="size-4.5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-100">TechSell</p>
            <p className="text-[10px] font-medium text-emerald-400">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Scrollable menu */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-4">
          {menuGroups.map((group) => (
            <MenuGroupSection
              key={group.title}
              group={group}
              activePath={location.pathname}
            />
          ))}
        </div>
      </div>

      {/* Bottom items */}
      <div className="border-t border-zinc-800 px-3 py-3">
        <div className="space-y-0.5">
          {bottomItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                onClick={() => item.label === "Đăng xuất" ? setIsLogoutDialogOpen(true) : navigate(item.path)}
                className="group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-zinc-400 transition-all hover:bg-zinc-800 hover:text-zinc-100"
              >
                <Icon className="size-4 text-zinc-500 transition-colors group-hover:text-zinc-300" />
                <span className="flex-1">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Logout Dialog */}
      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent
          className="max-w-sm"
          style={{ backgroundColor: '#18181b', color: '#fafafa' }}
        >
          <DialogHeader>
            <DialogTitle style={{ color: '#fafafa' }}>Xác nhận đăng xuất</DialogTitle>
            <DialogDescription style={{ color: '#a1a1aa' }}>
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản admin không?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 gap-2">
            <Button
              variant="outline"
              className="border-zinc-600 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
              onClick={() => setIsLogoutDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setIsLogoutDialogOpen(false)
                console.log("Đăng xuất")
              }}
            >
              Đăng xuất
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  )
}
