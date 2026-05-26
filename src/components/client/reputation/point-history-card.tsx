import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface PointHistoryItem {
  id: number
  reason: string
  points: number
  date: string
}

interface PointHistoryCardProps {
  history: PointHistoryItem[]
}

export function PointHistoryCard({ history }: PointHistoryCardProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Lịch sử điểm đánh giá</CardTitle>
        <CardDescription className="text-zinc-500">Các hoạt động gần đây ảnh hưởng điểm số</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {history.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/40 px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-200">{item.reason}</p>
              <p className="mt-0.5 text-[11px] text-zinc-500">{item.date}</p>
            </div>
            <p className={cn("text-xs font-semibold", item.points > 0 ? "text-emerald-300" : "text-rose-300")}>
              {item.points > 0 ? `+${item.points}` : item.points}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
