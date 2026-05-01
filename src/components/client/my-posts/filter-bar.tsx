import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"


type ListTab = "all" | "active" | "sold" | "hidden"
type TimeFilter = "all" | "1d" | "7d" | "30d"

interface FilterBarProps {
  tab: ListTab
  onTabChange: (tab: ListTab) => void
  searchKeyword: string
  onSearchChange: (keyword: string) => void
  timeFilter: TimeFilter
  onTimeFilterChange: (filter: TimeFilter) => void
  counts: {
    total: number
    active: number
    sold: number
    hidden: number
  }
}

const tabs: { id: ListTab; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "active", label: "Đang bán" },
  { id: "sold", label: "Đã bán" },
  { id: "hidden", label: "Đã ẩn" },
]

const timeFilters: { id: TimeFilter; label: string }[] = [
  { id: "all", label: "Mọi thời gian" },
  { id: "1d", label: "24 giờ qua" },
  { id: "7d", label: "7 ngày qua" },
  { id: "30d", label: "30 ngày qua" },
]

export function FilterBar({
  tab,
  onTabChange,
  searchKeyword,
  onSearchChange,
  timeFilter,
  onTimeFilterChange,
  counts,
}: FilterBarProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onTabChange(t.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              tab === t.id
                ? "bg-zinc-100 text-zinc-900"
                : "border border-zinc-700 bg-zinc-900/60 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800/80",
            )}
          >
            {t.label}
            <span className="ml-1.5 text-xs opacity-80">
              ({t.id === "all" ? counts.total : t.id === "active" ? counts.active : t.id === "sold" ? counts.sold : counts.hidden})
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={searchKeyword}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tìm theo tiêu đề bài đăng..."
            className="h-10 border-zinc-700 bg-zinc-900 pl-9 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {timeFilters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => onTimeFilterChange(filter.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                timeFilter === filter.id
                  ? "bg-zinc-100 text-zinc-900"
                  : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
