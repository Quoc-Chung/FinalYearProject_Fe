import { BadgeCheck } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type BadgeItem = {
  id: number
  name: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  unlocked: boolean
  progressText?: string
  unlockedAt?: string
}

interface BadgesListCardProps {
  badges: BadgeItem[]
}

export function BadgesListCard({ badges }: BadgesListCardProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Danh sách huy hiệu</CardTitle>
        <CardDescription className="text-zinc-500">
          Huy hiệu mở khóa giúp tăng độ tin cậy khi hiển thị hồ sơ người bán.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {badges.map((badge) => (
          <article
            key={badge.id}
            className={cn(
              "rounded-xl border p-3 transition",
              badge.unlocked
                ? "border-emerald-500/30 bg-emerald-500/8"
                : "border-zinc-800 bg-zinc-900/40",
            )}
          >
            <div className="mb-2 flex items-center gap-2">
              <div
                className={cn(
                  "grid size-9 place-items-center rounded-lg border",
                  badge.unlocked
                    ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                    : "border-zinc-700 bg-zinc-800 text-zinc-400",
                )}
              >
                <badge.icon className="size-4.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-100">{badge.name}</p>
                <p className="text-[11px] text-zinc-500">
                  {badge.unlocked ? "Đã mở khóa" : "Chưa mở khóa"}
                </p>
              </div>
            </div>
            <p className="text-xs leading-5 text-zinc-400">{badge.description}</p>
            <div className="mt-2 text-[11px]">
              {badge.unlocked ? (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <BadgeCheck className="size-3.5" />
                  Nhận ngày {badge.unlockedAt}
                </span>
              ) : (
                <span className="text-zinc-500">{badge.progressText}</span>
              )}
            </div>
          </article>
        ))}
      </CardContent>
    </Card>
  )
}
