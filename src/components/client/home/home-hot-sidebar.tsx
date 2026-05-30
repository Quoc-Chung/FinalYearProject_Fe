import { useEffect, useState } from "react"
import { Flame, Trophy } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { getTopSellers, type TopSeller } from "@/api/user/userAPI"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

type HomeHotSidebarProps = {
  todayCount?: number
}

function getAvatarFallback(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function formatCount(count: number): string {
  if (count >= 1000000) return (count / 1000000).toFixed(1) + "M"
  if (count >= 1000) return (count / 1000).toFixed(1) + "K"
  return String(count)
}

export function HomeHotSidebar({ todayCount = 0 }: HomeHotSidebarProps) {
  const [topSellers, setTopSellers] = useState<TopSeller[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchTopSellers = async () => {
      try {
        const res = await getTopSellers(5)
        setTopSellers(res.data)
      } catch (err) {
        console.error("[HomeHotSidebar] Failed to fetch top sellers:", err)
        toast.error("Không thể tải top người bán")
      } finally {
        setLoading(false)
      }
    }

    fetchTopSellers()
  }, [])

  if (loading) {
    return (
      <aside className="hidden w-[350px] shrink-0 xl:block">
        <div className="sticky top-[76px] space-y-3">
          {/* Nhiệt hôm nay skeleton */}
          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-2 flex items-center gap-2 text-rose-500 dark:text-rose-300">
              <Flame className="size-4" />
              <p className="text-xs font-semibold tracking-[0.08em] uppercase">Nhiệt hôm nay</p>
            </div>
            <Skeleton className="h-8 w-16 bg-zinc-200 dark:bg-zinc-700" />
            <Skeleton className="mt-1 h-3 w-40 bg-zinc-200 dark:bg-zinc-700" />
          </section>

          {/* Top sellers skeleton */}
          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-3 flex items-center gap-2">
              <Trophy className="size-4 text-amber-500 dark:text-amber-300" />
              <Skeleton className="h-4 w-32 bg-zinc-200 dark:bg-zinc-700" />
            </div>
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 rounded-lg bg-zinc-50 px-3 py-2.5 dark:bg-zinc-800/70">
                  <Skeleton className="size-10 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-28 bg-zinc-200 dark:bg-zinc-700" />
                    <div className="flex gap-3">
                      <Skeleton className="h-3 w-12 bg-zinc-200 dark:bg-zinc-700" />
                      <Skeleton className="h-3 w-12 bg-zinc-200 dark:bg-zinc-700" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>
    )
  }

  return (
    <aside className="hidden w-[350px] shrink-0 xl:block">
      <div className="sticky top-[76px] space-y-3">
        {/* Nhiệt hôm nay */}
        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-2 flex items-center gap-2 text-rose-500 dark:text-rose-300">
            <Flame className="size-4" />
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Nhiệt hôm nay</p>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{todayCount}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">Bài đăng đang được quan tâm</p>
        </section>

        {/* Top người bán */}
        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="size-4 text-amber-500 dark:text-amber-300" />
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Top người nổi bật</p>
          </div>
          <div className="space-y-2">
            {topSellers.map((seller, index) => (
              <div
                key={seller.userId}
                onClick={() => navigate(`/user/${seller.userId}`)}
                className="group flex cursor-pointer items-center gap-3 rounded-lg bg-zinc-50 px-3 py-2.5 transition-colors hover:bg-zinc-100 dark:bg-zinc-800/70 dark:hover:bg-zinc-800"
              >
                <div className="relative shrink-0">
                  <span className="absolute -left-1 -top-1 flex size-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-amber-900 dark:bg-amber-600 dark:text-amber-100">
                    {index + 1}
                  </span>
                  <Avatar className="size-10 border border-zinc-200 dark:border-zinc-700">
                    {seller.avatarUrl ? (
                      <AvatarImage src={seller.avatarUrl} alt={seller.fullName} />
                    ) : null}
                    <AvatarFallback className="text-xs">
                      {getAvatarFallback(seller.fullName)}
                    </AvatarFallback>
                  </Avatar>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-900 group-hover:text-black dark:text-zinc-100 dark:group-hover:text-white">
                    {seller.fullName}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{seller.countPost} bài đăng</span>
                    <span>•</span>
                    <span>{formatCount(seller.countFollower)} theo dõi</span>
                  </div>
                </div>
              </div>
            ))}

            {topSellers.length === 0 && (
              <p className="py-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Chưa có dữ liệu
              </p>
            )}
          </div>
        </section>
      </div>
    </aside>
  )
}
