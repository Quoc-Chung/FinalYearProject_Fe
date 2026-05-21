import { Filter, Search } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Clock3 } from "lucide-react"

type SavedCollection = "all" | "want_to_buy" | "compare_later"
type SortMode = "newest_saved" | "most_liked" | "price_low" | "price_high"

interface SavedPostsFilterProps {
  keyword: string
  onKeywordChange: (keyword: string) => void
  collection: SavedCollection
  onCollectionChange: (collection: SavedCollection) => void
  onlyRecent: boolean
  onOnlyRecentChange: (onlyRecent: boolean) => void
  sortMode: SortMode
  onSortModeChange: (sortMode: SortMode) => void
}

const collectionTabs: { id: SavedCollection; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "want_to_buy", label: "Muốn mua" },
  { id: "compare_later", label: "So sánh sau" },
]

const sortModes: { id: SortMode; label: string }[] = [
  { id: "newest_saved", label: "Lưu gần đây" },
  { id: "most_liked", label: "Nhiều quan tâm" },
  { id: "price_low", label: "Giá thấp trước" },
  { id: "price_high", label: "Giá cao trước" },
]

export function SavedPostsFilter({
  keyword,
  onKeywordChange,
  collection,
  onCollectionChange,
  onlyRecent,
  onOnlyRecentChange,
  sortMode,
  onSortModeChange,
}: SavedPostsFilterProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-900/60 py-4 text-zinc-100 ring-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <Filter className="size-4 text-zinc-400" />
          Bộ lọc bài đã lưu
        </CardTitle>
        <CardDescription className="text-zinc-500">
          Tìm nhanh theo tiêu đề, tag và nhóm lưu để quản lý danh sách thuận tiện hơn.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
          <Input
            value={keyword}
            onChange={(event) => onKeywordChange(event.target.value)}
            placeholder="Tìm theo tiêu đề hoặc tag..."
            className="h-10 border-zinc-700 bg-zinc-900 pl-9 text-zinc-100 placeholder:text-zinc-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {collectionTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onCollectionChange(tab.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                collection === tab.id
                  ? "bg-zinc-100 text-zinc-900"
                  : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800",
              )}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onOnlyRecentChange(!onlyRecent)}
            className={cn(
              "ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              onlyRecent
                ? "bg-emerald-500/20 text-emerald-300"
                : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800",
            )}
          >
            <Clock3 className="size-3.5" />
            Chỉ 3 ngày gần đây
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {sortModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSortModeChange(mode.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                sortMode === mode.id
                  ? "bg-indigo-500/20 text-indigo-300"
                  : "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800",
              )}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
