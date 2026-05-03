import {
  Bell,
  BookmarkCheck,
  CircleHelp,
  ExternalLink,
  FileText,
  History,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  PlusCircle,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Tag,
  User,
} from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { useAppDispatch, useAppSelector } from "@/store/index"
import { logout, clearAuth } from "@/store/slices/authSlice"
import { persistor } from "@/store/store"
import { useNavigate } from "react-router-dom"

const mockNotifications = [
  {
    id: 1,
    title: "minhhoang.dev đã nhắn tin cho bạn",
    time: "5 phút trước",
    unread: true,
    icon: MessageCircle,
    iconClass: "text-sky-400",
  },
  {
    id: 2,
    title: "Có người quan tâm bài đăng iPhone 14 Pro Max của bạn",
    time: "1 giờ trước",
    unread: true,
    icon: Tag,
    iconClass: "text-emerald-400",
  },
  {
    id: 3,
    title: "Nhắc nhở: xác nhận giao dịch trong 24h để giữ uy tín",
    time: "2 giờ trước",
    unread: false,
    icon: ShieldAlert,
    iconClass: "text-amber-400"
  },
  {
    id: 4,
    title: "MacBook trong danh sách theo dõi vừa hạ giá",
    time: "Hôm qua",
    unread: false,
    icon: Package,
    iconClass: "text-violet-400",
  },
  {
    id: 5,
    title: "Bài đăng của bạn đã được duyệt và hiển thị công khai",
    time: "Hôm qua",
    unread: false,
    icon: FileText,
    iconClass: "text-zinc-400",
  },
] as const

export function HomeHeader() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)

  const goToMessages = () => {
    navigate("/messages")
  }

  const goToProfile = () => {
    navigate("/profile")
  }

  const goToReputation = () => {
    navigate("/profile/reputation")
  }

  const goToHelpFeedback = () => {
    navigate("/help/phan-hoi-bao-loi")
  }

  const goToSavedPosts = () => {
    navigate("/saved-posts")
  }

  const goToAccountSettings = () => {
    navigate("/settings/account")
  }

  const goToEditProfile = () => {
    navigate("/edit-profile")
  }

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap()
    } catch {
      // ignore - vẫn tiếp tục clear local
    } finally {
      dispatch(clearAuth())
      await persistor.purge()
      toast.success("Đăng xuất thành công!", { position: "top-right" })
      window.location.href = "/sign-in"
    }
  }


  

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur">
      <div className="mx-auto flex h-[60px] w-full max-w-[1380px] items-center gap-4 px-4">
        <div className="flex w-[240px] items-center gap-2">
          <div className="grid size-8 place-items-center rounded-full bg-orange-500 text-sm font-bold text-black">
            r
          </div>
          <p className="text-lg font-semibold tracking-tight text-zinc-100"> Techcycle</p>
        </div>

        <div className="flex flex-1 justify-center">
          <div className="relative w-full max-w-[580px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
            <Input
              placeholder="Find anything"
              className="h-10 rounded-full border-zinc-700 bg-zinc-900 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:border-zinc-500"
            />
          </div>
        </div>

        <div className="flex w-[280px] items-center justify-end gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                title="Thông báo"
              >
                <Bell className="size-5" />
                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  2
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={10}
              className="no-scrollbar w-[min(calc(100vw-2rem),380px)] max-w-[380px] rounded-xl border-zinc-700 bg-zinc-900 p-0 text-zinc-100"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2.5">
                <p className="text-sm font-semibold text-zinc-100">Thông báo</p>
                <button
                  type="button"
                  className="text-xs font-medium text-emerald-400 transition hover:text-emerald-300"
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
                      "flex w-full gap-3 border-b border-zinc-800/80 px-3 py-3 text-left transition hover:bg-zinc-800/60",
                      item.unread ? "bg-zinc-800/30" : "",
                    ].join(" ")}
                  >
                    <div
                      className={[
                        "grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-800",
                        item.iconClass,
                      ].join(" ")}
                    >
                      <item.icon className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug text-zinc-100">{item.title}</p>
                      <p className="mt-1 text-xs text-zinc-500">{item.time}</p>
                    </div>
                    {item.unread ? (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-500" aria-hidden />
                    ) : null}
                  </button>
                ))}
              </div>
              <DropdownMenuSeparator className="m-0 bg-zinc-800" />
              <DropdownMenuItem className="cursor-pointer justify-center rounded-none py-3 text-sm text-zinc-300 focus:bg-zinc-800 focus:text-zinc-100">
                Xem tất cả thông báo
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
            onClick={goToMessages}
          >
            <MessageCircle className="size-5" />
          </Button>
          <Button className="h-9 rounded-full bg-zinc-100 px-4 text-zinc-900 hover:bg-zinc-200">
            <Plus className="size-4" />
            Create
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
              >
                <Avatar className="size-8 border border-zinc-700/80">
                <Avatar className="size-9 border border-zinc-700">
                    <AvatarImage src={user?.avatarUrl || `https://i.pravatar.cc/90?img=${Math.floor(Math.random() * 70)}`} alt={user?.fullName || "User"} />
                    <AvatarFallback>{user?.fullName?.slice(0, 2).toUpperCase() || "TC"}</AvatarFallback>
                  </Avatar>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={10}
              className="no-scrollbar w-80 min-w-80 rounded-xl border-zinc-700 bg-zinc-900 p-0 text-zinc-100"
            >
              <div className="p-3">
                <div className="mb-3 flex items-center gap-2.5 rounded-lg border border-zinc-700 bg-zinc-800/60 p-2.5">
                  <Avatar className="size-9 border border-zinc-700">
                    <AvatarImage src={user?.avatarUrl || `https://i.pravatar.cc/90?img=${Math.floor(Math.random() * 70)}`} alt={user?.fullName || "User"} />
                    <AvatarFallback>{user?.fullName?.slice(0, 2).toUpperCase() || "TC"}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-100">{user?.fullName || "Người dùng"}</p>
                    <p className="truncate text-xs text-zinc-400">{user?.email || "Chưa có email"}</p>
                    <p className="truncate text-xs text-emerald-300">+ 820 uy tín</p>
                  </div>
                </div>

                <div className="mb-2 grid grid-cols-3 gap-1 rounded-lg border border-zinc-700 bg-zinc-800/40 p-2 text-center">
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">12</p>
                    <p className="text-[11px] text-zinc-400">Đang bán</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">156</p>
                    <p className="text-[11px] text-zinc-400">Đã bán</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">4.9★</p>
                    <p className="text-[11px] text-zinc-400">Đánh giá</p>
                  </div>
                </div>
              </div>

              <DropdownMenuSeparator className="bg-zinc-700/80" />

              <div className="p-2">
                <DropdownMenuItem
                  className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100"
                  onClick={goToProfile}
                >
                  <User className="size-4 text-zinc-400" />
                  <span className="text-sm">Xem hồ sơ cá nhân</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100" onClick={goToEditProfile}>
                  <ExternalLink className="size-4 text-zinc-400" />
                  <div>
                    <p className="text-sm">Chỉnh sửa hồ sơ</p>
                    <p className="text-[11px] text-zinc-500">Avatar, tên, địa chỉ giao dịch</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100"
                  onClick={goToReputation}
                >
                  <Sparkles className="size-4 text-zinc-400" />
                  <div>
                    <p className="text-sm">Điểm uy tín & huy hiệu</p>
                    <p className="text-[11px] text-zinc-500">820 điểm · Top seller</p>
                  </div>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-zinc-700/80" />

                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <FileText className="size-4 text-zinc-400" />
                  <span className="text-sm">Bài đăng của tôi</span>
                  <span className="ml-auto inline-flex size-5 items-center justify-center rounded-full bg-blue-600/80 text-[11px] font-semibold text-white">
                    3
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <PlusCircle className="size-4 text-zinc-400" />
                  <span className="text-sm">Tạo bài đăng mới</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100"
                  onClick={goToSavedPosts}
                >
                  <BookmarkCheck className="size-4 text-zinc-400" />
                  <span className="text-sm">Bài đã lưu</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <History className="size-4 text-zinc-400" />
                  <span className="text-sm">Lịch sử xem & mua</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-zinc-700/80" />

                <DropdownMenuItem
                  className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100"
                  onClick={goToAccountSettings}
                >
                  <Settings className="size-4 text-zinc-400" />
                  <span className="text-sm">Cài đặt tài khoản</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100"
                  onClick={goToHelpFeedback}
                >
                  <CircleHelp className="size-4 text-zinc-400" />
                  <span className="text-sm">Trợ giúp & phản hồi</span>
                </DropdownMenuItem>
              </div>

              <DropdownMenuSeparator className="bg-zinc-700/80" />
              <div className="p-2">
                <DropdownMenuItem
                  className="gap-2.5 rounded-md px-2 py-2 text-rose-400 focus:bg-rose-500/10 focus:text-rose-300"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                  <span className="text-sm">Đăng xuất</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
