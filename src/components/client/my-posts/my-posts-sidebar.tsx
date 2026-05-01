import { BarChart3, Eye, MessageCircle } from "lucide-react"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface MyPostsSidebarProps {
  counts: {
    active: number
    sold: number
    hidden: number
  }
}

export function MyPostsSidebar({ counts }: MyPostsSidebarProps) {
  return (
    <div className="sticky top-[76px] space-y-4">
      <Card className="border border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
        <CardHeader className="border-b border-zinc-800 pb-4">
          <CardTitle className="text-base text-zinc-50">Tóm tắt nhanh</CardTitle>
          <CardDescription className="text-zinc-400">
            Số liệu minh họa — sẽ nối API sau.
          </CardDescription>
        </CardHeader>
        <div className="space-y-3 px-4">
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2.5">
            <span className="flex items-center gap-2 text-sm text-zinc-300">
              <BarChart3 className="size-4 text-emerald-400" />
              Đang bán
            </span>
            <span className="text-sm font-semibold text-zinc-100">{counts.active}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2.5">
            <span className="flex items-center gap-2 text-sm text-zinc-300">
              <Eye className="size-4 text-sky-400" />
              Lượt xem (7 ngày)
            </span>
            <span className="text-sm font-semibold text-zinc-100">1.2k</span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2.5">
            <span className="flex items-center gap-2 text-sm text-zinc-300">
              <MessageCircle className="size-4 text-amber-400" />
              Tin nhắn chờ
            </span>
            <span className="text-sm font-semibold text-zinc-100">3</span>
          </div>
        </div>
      </Card>

      <Card className="border border-zinc-800 bg-zinc-900/50 py-4 text-sm text-zinc-300 ring-0">
        <CardHeader>
          <CardTitle className="text-base text-zinc-100">Gợi ý</CardTitle>
          <CardDescription className="text-zinc-500">
            Cập nhật ảnh thật và mô tả rõ tình trạng để tăng lượt xem.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
