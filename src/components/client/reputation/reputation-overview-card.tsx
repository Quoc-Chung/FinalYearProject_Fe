import { Star, Crown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface ReputationOverviewCardProps {
  trustScore: number
  currentLevel: string
  nextLevel: string
  nextLevelTarget: number
  progressPercent: number
  unlockedCount: number
  totalBadges: number
}

export function ReputationOverviewCard({
  trustScore,
  currentLevel,
  nextLevel,
  nextLevelTarget,
  progressPercent,
  unlockedCount,
  totalBadges,
}: ReputationOverviewCardProps) {
  return (
    <Card className="border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 py-5 text-zinc-100 ring-0">
      <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">Hồ sơ uy tín</p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-50">điểm đánh giá & huy hiệu</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Theo dõi mức độ tin cậy tài khoản và các huy hiệu đạt được từ hoạt động mua bán.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/30">
              <Star className="size-3.5" />
              {trustScore} điểm đánh giá
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
              <Crown className="size-3.5" />
              {currentLevel}
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-zinc-400">
                Tiến độ lên hạng <span className="text-zinc-200">{nextLevel}</span>
              </span>
              <span className="font-semibold text-zinc-200">{progressPercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-800">
              <div
                className="h-2 rounded-full bg-linear-to-r from-blue-500 to-emerald-400"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              Cần thêm <span className="font-semibold text-zinc-300">{nextLevelTarget - trustScore}</span> điểm để
              mở {nextLevel}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <KpiCard title="Huy hiệu đã mở" value={`${unlockedCount}`} hint={`${totalBadges} tổng huy hiệu`} />
          <KpiCard title="Xếp hạng" value="#28" hint="Top người bán tháng này" />
          <KpiCard title="Chuỗi uy tín" value="67 ngày" hint="Không vi phạm" />
          <KpiCard title="Điểm tháng này" value="+95" hint="Đang tăng ổn định" />
        </div>
      </CardContent>
    </Card>
  )
}

function KpiCard({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
      <p className="truncate text-sm font-semibold text-zinc-100">{value}</p>
      <p className="mt-0.5 text-[11px] text-zinc-500">{title}</p>
      <p className="mt-0.5 text-[10px] text-zinc-600">{hint}</p>
    </div>
  )
}
