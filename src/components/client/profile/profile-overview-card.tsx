import { CheckCircle2, Star } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { User } from "@/types/auth"

interface ProfileOverviewCardProps {
  currentUser: User
  formValues: {
    avatarUrl: string
    fullName: string
  }
  summary: {
    approved: number
    pending: number
    sold: number
    totalValue: number
  }
}

function formatCurrency(value: number) {
  return `${value.toLocaleString("vi-VN")} đ`
}

function statusClasses(status: User["status"]) {
  if (status === "ACTIVE") {
    return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
  }
  if (status === "BANNED") return "bg-rose-500/15 text-rose-300 ring-rose-500/30"
  return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30"
}

export function ProfileOverviewCard({ currentUser, formValues, summary }: ProfileOverviewCardProps) {
  return (
    <Card className="border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 py-5 text-zinc-100 ring-0">
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar className="size-16 border border-zinc-700">
            <AvatarImage src={formValues.avatarUrl || currentUser.avatarUrl || ""} alt={currentUser.fullName} />
            <AvatarFallback>{currentUser.fullName?.slice(0, 2).toUpperCase() || "U"}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">Hồ sơ cá nhân</p>
            <h1 className="truncate text-2xl font-semibold text-zinc-50">{currentUser.fullName}</h1>
            <p className="mt-1 text-sm text-zinc-400">{currentUser.bio || "Chưa có giới thiệu"}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                  statusClasses(currentUser.status)
                )}
              >
                <CheckCircle2 className="size-3.5" />
                {currentUser.status}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/30">
                <Star className="size-3.5" />
                {currentUser.trustScore} điểm uy tín
              </span>
            </div>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:w-[270px]">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="text-lg font-semibold text-zinc-100">{summary.approved}</p>
            <p className="text-xs text-zinc-500">Bài đã duyệt</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="text-lg font-semibold text-zinc-100">{summary.pending}</p>
            <p className="text-xs text-zinc-500">Đang chờ duyệt</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="text-lg font-semibold text-zinc-100">{summary.sold}</p>
            <p className="text-xs text-zinc-500">Đã bán</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="truncate text-lg font-semibold text-zinc-100">{formatCurrency(summary.totalValue)}</p>
            <p className="text-xs text-zinc-500">Tổng giá trị tin</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
