import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Bell,
  Search,
  LogOut,
  MessageCircle,
  Tag,
  ShieldAlert,
  Package,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/useLogout";

const mockNotifications = [
  {
    id: 1,
    title: "Có 5 bài đăng mới chờ duyệt",
    time: "5 phút trước",
    unread: true,
    icon: FileText,
    iconClass: "text-emerald-400",
  },
  {
    id: 2,
    title: "Báo cáo vi phạm mới từ người dùng",
    time: "15 phút trước",
    unread: true,
    icon: ShieldAlert,
    iconClass: "text-red-400",
  },
  {
    id: 3,
    title: "Hệ thống AI ghi nhận 3 bài đăng bất thường",
    time: "30 phút trước",
    unread: false,
    icon: Tag,
    iconClass: "text-amber-400",
  },
  {
    id: 4,
    title: "Người dùng mới đăng ký: tran.nguyen",
    time: "1 giờ trước",
    unread: false,
    icon: Package,
    iconClass: "text-violet-400",
  },
  {
    id: 5,
    title: "Tin nhắn phản hồi từ đội ngũ hỗ trợ",
    time: "2 giờ trước",
    unread: false,
    icon: MessageCircle,
    iconClass: "text-sky-400",
  },
];

export function AdminHeader() {
  const logoutHandler = useLogout();
  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Bảng điều khiển</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="h-9 w-64 rounded-lg border border-zinc-200 bg-zinc-50 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <Bell className="size-5" />
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={10}
            className="no-scrollbar w-[min(calc(100vw-2rem),380px)] max-w-[380px] rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Thông báo</p>
              <button
                type="button"
                className="text-xs font-medium text-emerald-600 transition hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                Đánh dấu đã đọc
              </button>
            </div>
            <div className="no-scrollbar max-h-[min(420px,calc(100vh-200px))] overflow-y-auto">
              {mockNotifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={[
                    "flex w-full gap-3 border-b border-zinc-200 px-3 py-3 text-left transition hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-800/60",
                    item.unread ? "bg-zinc-100 dark:bg-zinc-800/30" : "",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 dark:bg-zinc-800",
                      item.iconClass,
                    ].join(" ")}
                  >
                    <item.icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{item.time}</p>
                  </div>
                  {item.unread ? (
                    <span
                      className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-500"
                      aria-hidden
                    />
                  ) : null}
                </button>
              ))}
            </div>
            <DropdownMenuSeparator className="m-0 bg-zinc-200 dark:m-0 dark:bg-zinc-800" />
            <DropdownMenuItem className="cursor-pointer justify-center rounded-none py-3 text-sm text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-300 dark:focus:bg-zinc-800 dark:focus:text-zinc-100">
              Xem tất cả thông báo
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Avatar className="size-9 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage
                  src="https://i.pravatar.cc/80?img=33"
                  alt="Admin"
                />
                <AvatarFallback className="bg-emerald-600 text-white">AD</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-64 rounded-xl border border-zinc-200 bg-white p-2 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <div className="mb-2 flex items-center gap-3 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
              <Avatar className="size-10 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage
                  src="https://i.pravatar.cc/80?img=33"
                  alt="Admin"
                />
                <AvatarFallback className="bg-emerald-600 text-white dark:bg-emerald-600 dark:text-white">
                  AD
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Admin
                </p>
                <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                  admin@techsell.vn
                </p>
              </div>
            </div>
            <DropdownMenuItem
              onClick={logoutHandler}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-500/20 py-2.5 text-sm font-medium text-red-600 hover:bg-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:hover:bg-red-500/30"
            >
              <LogOut className="size-4" />
              Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
