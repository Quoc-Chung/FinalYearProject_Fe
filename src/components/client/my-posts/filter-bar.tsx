import { Search, Clock, ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useState, useRef, useEffect } from "react"

export type ListTab = "PENDING" | "APPROVED" | "REJECTED" | "SOLD" | "HIDDEN" | "VIOLATION"
export type TimeFilter = "all" | "1d" | "7d" | "30d"

interface FilterBarProps {
  tab: ListTab
  onTabChange: (tab: ListTab) => void
  searchKeyword: string
  onSearchChange: (keyword: string) => void
  timeFilter: TimeFilter
  onTimeFilterChange: (filter: TimeFilter) => void
  counts: {
    pending: number
    active: number
    sold: number
    rejected?: number
    hidden?: number
    violation?: number
  }
}

const tabs: { id: ListTab; label: string; color: string; activeColor: string }[] = [
  { id: "PENDING",   label: "Chờ duyệt",   color: "text-amber-400",  activeColor: "bg-amber-400/10 text-amber-300 border-amber-500/40" },
  { id: "APPROVED",  label: "Đã duyệt",    color: "text-emerald-400", activeColor: "bg-emerald-400/10 text-emerald-300 border-emerald-500/40" },
  { id: "REJECTED",  label: "Từ chối",     color: "text-red-400",    activeColor: "bg-red-400/10 text-red-300 border-red-500/40" },
  { id: "SOLD",      label: "Đã bán",      color: "text-blue-400",   activeColor: "bg-blue-400/10 text-blue-300 border-blue-500/40" },
  { id: "HIDDEN",    label: "Đã ẩn",      color: "text-gray-400",   activeColor: "bg-gray-400/10 text-gray-300 border-gray-500/40" },
  { id: "VIOLATION", label: "Vi phạm",     color: "text-purple-400",  activeColor: "bg-purple-400/10 text-purple-300 border-purple-500/40" },
]

const timeFilters: { id: TimeFilter; label: string }[] = [
  { id: "all", label: "Mọi thời gian" },
  { id: "1d",  label: "24 giờ qua"   },
  { id: "7d",  label: "7 ngày qua"   },
  { id: "30d", label: "30 ngày qua"  },
]

function getCount(
  id: ListTab,
  counts: FilterBarProps["counts"]
): number {
  switch (id) {
    case "PENDING":   return counts.pending
    case "APPROVED":  return counts.active
    case "REJECTED":  return counts.rejected ?? 0
    case "SOLD":      return counts.sold
    case "HIDDEN":    return counts.hidden ?? 0
    case "VIOLATION": return counts.violation ?? 0
    default:          return 0
  }
}

export function FilterBar({
  tab,
  onTabChange,
  searchKeyword,
  onSearchChange,
  timeFilter,
  onTimeFilterChange,
  counts,
}: FilterBarProps) {
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setTimeDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const activeTimeLabel = timeFilters.find((f) => f.id === timeFilter)?.label ?? "Mọi thời gian"

  return (
    <div className="space-y-3 w-[820px] ml-2">
      {/* Tab strip */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white p-1.5 scrollbar-hide dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex gap-1.5 w-full justify-between">
          {tabs.map((t) => {
            const count = getCount(t.id, counts)
            const isActive = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTabChange(t.id)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all whitespace-nowrap",
                  isActive
                    ? t.activeColor
                    : "border-transparent text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-300",
                )}
              >
                {t.label}
                {count > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums",
                      isActive ? "bg-white/15 text-white" : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Search + time filter */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={searchKeyword}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tiêu đề bài đăng..."
            className="h-10 border-zinc-300 bg-white pl-9 text-zinc-900 placeholder:text-zinc-500 focus-visible:border-zinc-500 focus-visible:ring-0 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        {/* Time dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setTimeDropdownOpen((p) => !p)}
            className={cn(
              "flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-sm transition-colors",
              timeFilter !== "all"
                ? "border-zinc-400 bg-zinc-100 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
                : "border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200",
            )}
          >
            <Clock className="size-3.5" />
            <span className="hidden sm:inline">{activeTimeLabel}</span>
            <ChevronDown
              className={cn(
                "size-3.5 transition-transform",
                timeDropdownOpen && "rotate-180",
              )}
            />
          </button>

          {timeDropdownOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-20 min-w-[160px] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
              {timeFilters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => { onTimeFilterChange(f.id); setTimeDropdownOpen(false) }}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm transition-colors",
                    timeFilter === f.id
                      ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-200",
                  )}
                >
                  {timeFilter === f.id && (
                    <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                  )}
                  {timeFilter !== f.id && <span className="size-1.5 shrink-0" />}
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}