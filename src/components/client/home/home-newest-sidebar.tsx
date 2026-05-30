import { useEffect, useState } from "react"
import { Sparkles } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { getNewestPostsSidebar, type NewestPostSidebar } from "@/api/tab-home/tabHomeAPI"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

type HomeNewestSidebarProps = {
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

function formatPrice(price: number): string {
  if (price <= 0) return "Liên hệ"
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price).replace("₫", "") + "₫"
}

function formatCount(count: number): string {
  if (count >= 1000) return (count / 1000).toFixed(1) + "K"
  return String(count)
}

export function HomeNewestSidebar({ todayCount = 0 }: HomeNewestSidebarProps) {
  const [posts, setPosts] = useState<NewestPostSidebar[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchNewestPosts = async () => {
      try {
        const res = await getNewestPostsSidebar(5)
        setPosts(res.data)
      } catch (err) {
        console.error("[HomeNewestSidebar] Failed to fetch newest posts:", err)
        toast.error("Không thể tải bài đăng mới")
      } finally {
        setLoading(false)
      }
    }

    fetchNewestPosts()
  }, [])

  if (loading) {
    return (
      <aside className="hidden w-[350px] shrink-0 xl:block">
        <div className="sticky top-[76px] space-y-3">
          {/* Realtime feed skeleton */}
          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-2 flex items-center gap-2 text-sky-500 dark:text-sky-300">
              <Sparkles className="size-4" />
              <p className="text-xs font-semibold tracking-[0.08em] uppercase">Realtime feed</p>
            </div>
            <Skeleton className="h-8 w-16 bg-zinc-200 dark:bg-zinc-700" />
            <Skeleton className="mt-1 h-3 w-40 bg-zinc-200 dark:bg-zinc-700" />
          </section>

          {/* Newest posts skeleton */}
          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-3 flex items-center gap-2">
              <Skeleton className="h-4 w-32 bg-zinc-200 dark:bg-zinc-700" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-start gap-3 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/70">
                  <Skeleton className="size-14 shrink-0 rounded-lg bg-zinc-200 dark:bg-zinc-700" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-full bg-zinc-200 dark:bg-zinc-700" />
                    <Skeleton className="h-3 w-24 bg-zinc-200 dark:bg-zinc-700" />
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-5 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                      <Skeleton className="h-3 w-20 bg-zinc-200 dark:bg-zinc-700" />
                    </div>
                  </div>
                  <div className="shrink-0 space-y-1.5 text-right">
                    <Skeleton className="h-3.5 w-16 bg-zinc-200 dark:bg-zinc-700" />
                    <div className="flex items-center justify-end gap-2">
                      <Skeleton className="h-3 w-8 bg-zinc-200 dark:bg-zinc-700" />
                      <Skeleton className="h-3 w-8 bg-zinc-200 dark:bg-zinc-700" />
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
        {/* Realtime feed header */}
        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-2 flex items-center gap-2 text-sky-500 dark:text-sky-300">
            <Sparkles className="size-4" />
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Realtime feed</p>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{todayCount}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">Bài đăng mới trong ngày hôm nay</p>
        </section>

        {/* Newest posts list */}
        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-3 flex items-center gap-2">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Bài đăng mới trong ngày
            </p>
          </div>
          <div className="space-y-3">
            {posts.map((post) => (
              <div
                key={post.postId}
                onClick={() => navigate(`/post/${post.postId}`)}
                className="group flex cursor-pointer items-start gap-3 rounded-xl bg-zinc-50 p-3 transition-all hover:bg-zinc-100 dark:bg-zinc-800/70 dark:hover:bg-zinc-800"
              >
                {/* Thumbnail */}
                <div className="relative shrink-0">
                  {post.thumbnailUrl ? (
                    <img
                      src={post.thumbnailUrl}
                      alt={post.title}
                      className="size-14 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="size-14 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center">
                      <span className="text-lg">📱</span>
                    </div>
                  )}
                  {post.mediaType === "VIDEO" && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/30">
                        <div className="size-6 rounded-full bg-white/80 flex items-center justify-center">
                          <div className="size-0 border-4 border-transparent border-l-6 border-l-zinc-800 ml-0.5" />
                        </div>
                      </div>
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-snug text-zinc-900 group-hover:text-black dark:text-zinc-100 dark:group-hover:text-white">
                    {post.title}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatPrice(post.price)}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Avatar className="size-5 border border-zinc-200 dark:border-zinc-700">
                      {post.userAvatarUrl ? (
                        <AvatarImage src={post.userAvatarUrl} alt={post.userFullName} />
                      ) : null}
                      <AvatarFallback className="text-[8px]">
                        {getAvatarFallback(post.userFullName)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {post.userFullName}
                    </p>
                  </div>
                </div>

                {/* Stats & time */}
                <div className="shrink-0 space-y-1 text-right">
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {post.relativeTime}
                  </p>
                  <div className="flex items-center justify-end gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                    <span title="Lượt thích">❤️ {formatCount(post.countReaction)}</span>
                    <span title="Bình luận">💬 {formatCount(post.countComment)}</span>
                  </div>
                </div>
              </div>
            ))}

            {posts.length === 0 && (
              <p className="py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Chưa có bài đăng nào hôm nay
              </p>
            )}
          </div>
        </section>
      </div>
    </aside>
  )
}
