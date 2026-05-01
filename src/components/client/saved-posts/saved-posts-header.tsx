import { Bookmark } from "lucide-react"
import { Card } from "@/components/ui/card"

interface SavedPostsHeaderProps {
  summary: {
    total: number
    wantToBuy: number
    compareLater: number
    newSaved: number
  }
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
      <p className="text-lg font-semibold text-zinc-100">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  )
}

export function SavedPostsHeader({ summary }: SavedPostsHeaderProps) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-900/95 to-zinc-950 p-5 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.8)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
            <Bookmark className="size-3.5" />
            Danh sách yêu thích
          </div>
          <h1 className="text-xl font-semibold text-zinc-50">Bài đã lưu</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Lưu và theo dõi các bài đăng bạn quan tâm để so sánh giá và chốt nhanh khi có deal tốt.
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:w-[340px]">
          <StatCard label="Tổng đã lưu" value={summary.total} />
          <StatCard label="Mới lưu (24h)" value={summary.newSaved} />
          <StatCard label="Muốn mua" value={summary.wantToBuy} />
          <StatCard label="So sánh sau" value={summary.compareLater} />
        </div>
      </div>
    </div>
  )
}
