import {
  Bell,
  Bookmark,
  CircleHelp,
  ExternalLink,
  FileText,
  History,
  LogOut,
  MessageCircle,
  Plus,
  PlusCircle,
  Search,
  Settings,
  Sparkles,
  User,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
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
import { signOutMockUser } from "@/lib/mock-auth"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function HomeHeader() {
  const navigate = useNavigate()

  const handleLogout = () => {
    signOutMockUser()
    navigate("/sign-in")
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur">
      <div className="mx-auto flex h-[60px] w-full max-w-[1380px] items-center gap-4 px-4">
        <div className="flex w-[240px] items-center gap-2">
          <div className="grid size-8 place-items-center rounded-full bg-orange-500 text-sm font-bold text-black">
            r
          </div>
          <p className="text-lg font-semibold tracking-tight text-zinc-100"> Tech master</p>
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
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <Bell className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>Thông báo</TooltipContent>
          </Tooltip>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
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
                  <AvatarImage src="https://i.pravatar.cc/80?img=4" alt="You" />
                  <AvatarFallback>TC</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={10}
              className="w-80 min-w-80 rounded-xl border-zinc-700 bg-zinc-900 p-0 text-zinc-100"
            >
              <div className="p-3">
                <div className="mb-3 flex items-center gap-2.5 rounded-lg border border-zinc-700 bg-zinc-800/60 p-2.5">
                  <Avatar className="size-9 border border-zinc-700">
                    <AvatarImage src="https://i.pravatar.cc/90?img=15" alt="Trần Nguyễn" />
                    <AvatarFallback>TN</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-100">Trần Nguyễn</p>
                    <p className="truncate text-xs text-zinc-400">u/trannguyen_tech</p>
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
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <User className="size-4 text-zinc-400" />
                  <span className="text-sm">Xem hồ sơ cá nhân</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <ExternalLink className="size-4 text-zinc-400" />
                  <div>
                    <p className="text-sm">Chỉnh sửa hồ sơ</p>
                    <p className="text-[11px] text-zinc-500">Avatar, tên, địa chỉ giao dịch</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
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
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <Bookmark className="size-4 text-zinc-400" />
                  <span className="text-sm">Bài đã lưu</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <History className="size-4 text-zinc-400" />
                  <span className="text-sm">Lịch sử xem & mua</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <MessageCircle className="size-4 text-zinc-400" />
                  <span className="text-sm">Tin nhắn</span>
                  <span className="ml-auto inline-flex size-5 items-center justify-center rounded-full bg-blue-600/80 text-[11px] font-semibold text-white">
                    5
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <Bell className="size-4 text-zinc-400" />
                  <span className="text-sm">Thông báo</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="bg-zinc-700/80" />

                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
                  <Settings className="size-4 text-zinc-400" />
                  <span className="text-sm">Cài đặt tài khoản</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-200 focus:bg-zinc-800 focus:text-zinc-100">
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
