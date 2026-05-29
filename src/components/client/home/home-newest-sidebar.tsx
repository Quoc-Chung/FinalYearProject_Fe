import { Skeleton } from "@/components/ui/skeleton"
import type { Post } from "@/components/client/post/types"

type HomeNewestSidebarProps = {
  posts: Post[]
  isLoading?: boolean
}

const parseHoursAgo = (timeText: string) => {
  const match = timeText.match(/\d+/)
  if (!match) return Number.MAX_SAFE_INTEGER
  return Number(match[0])
}

export function HomeNewestSidebar({ posts, isLoading }: HomeNewestSidebarProps) {
  const latestPosts = [...posts].sort((a, b) => parseHoursAgo(a.time) - parseHoursAgo(b.time)).slice(0, 5)

  if (isLoading) {
    return (
      <aside className="hidden w-[350px] shrink-0 xl:block">
        <div className="sticky top-[76px] space-y-3">
          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-2 flex items-center gap-2 text-sky-500 dark:text-sky-300">
              <p className="text-xs font-semibold tracking-[0.08em] uppercase">Realtime feed</p>
            </div>
            <Skeleton className="h-8 w-16 bg-zinc-200 dark:bg-zinc-700" />
            <Skeleton className="mt-1 h-3 w-40 bg-zinc-200 dark:bg-zinc-700" />
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-3 flex items-center gap-2">
              <Skeleton className="h-4 w-32 bg-zinc-200 dark:bg-zinc-700" />
            </div>
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="rounded-lg bg-zinc-100 dark:bg-zinc-800/70 px-3 py-2">
                  <Skeleton className="h-4 w-full bg-zinc-200 dark:bg-zinc-700" />
                  <div className="mt-1 flex items-center justify-between">
                    <Skeleton className="h-3 w-16 bg-zinc-200 dark:bg-zinc-700" />
                    <Skeleton className="h-3 w-12 bg-zinc-200 dark:bg-zinc-700" />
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
        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-2 flex items-center gap-2 text-sky-500 dark:text-sky-300">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Realtime feed</p>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{latestPosts.length}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">Bài đăng mới trong vài giờ gần đây</p>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-3 flex items-center gap-2">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Vừa đăng gần đây</p>
          </div>
          <div className="space-y-2">
            {latestPosts.map((post) => (
              <div key={post.id} className="rounded-lg bg-zinc-100 dark:bg-zinc-800/70 px-3 py-2">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{post.title}</p>
                <div className="mt-1 flex items-center justify-between text-xs text-zinc-500">
                  <span>{post.community}</span>
                  <span>{post.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </aside>
  )
}
