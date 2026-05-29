import { Flame, Trophy } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import type { Post } from "@/components/client/post/types"

type HomeHotSidebarProps = {
  posts: Post[]
  isLoading?: boolean
}

const getHotScore = (post: Post) => post.likes * 2 + post.comments * 3 + post.shares * 4

export function HomeHotSidebar({ posts, isLoading }: HomeHotSidebarProps) {
  const topAuthors = [...posts]
    .sort((a, b) => getHotScore(b) - getHotScore(a))
    .slice(0, 4)

  if (isLoading) {
    return (
      <aside className="hidden w-[350px] shrink-0 xl:block">
        <div className="sticky top-[76px] space-y-3">
          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-2 flex items-center gap-2 text-rose-500 dark:text-rose-300">
              <Flame className="size-4" />
              <p className="text-xs font-semibold tracking-[0.08em] uppercase">Nhiệt hôm nay</p>
            </div>
            <Skeleton className="h-8 w-16 bg-zinc-200 dark:bg-zinc-700" />
            <Skeleton className="mt-1 h-3 w-40 bg-zinc-200 dark:bg-zinc-700" />
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="mb-3 flex items-center gap-2">
              <Trophy className="size-4 text-amber-500 dark:text-amber-300" />
              <Skeleton className="h-4 w-32 bg-zinc-200 dark:bg-zinc-700" />
            </div>
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="rounded-lg bg-zinc-100 dark:bg-zinc-800/70 px-3 py-2">
                  <Skeleton className="h-3 w-6 bg-zinc-200 dark:bg-zinc-700" />
                  <Skeleton className="mt-1 h-4 w-full bg-zinc-200 dark:bg-zinc-700" />
                  <Skeleton className="mt-1 h-3 w-16 bg-zinc-200 dark:bg-zinc-700" />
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
          <div className="mb-2 flex items-center gap-2 text-rose-500 dark:text-rose-300">
            <Flame className="size-4" />
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Nhiệt hôm nay</p>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{posts.length}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">Bài đăng đang được quan tâm</p>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="size-4 text-amber-500 dark:text-amber-300" />
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Top người bán hot</p>
          </div>
          <div className="space-y-2">
            {topAuthors.map((post, index) => (
              <div key={post.id} className="rounded-lg bg-zinc-100 dark:bg-zinc-800/70 px-3 py-2">
                <p className="text-xs text-zinc-600 dark:text-zinc-400">#{index + 1}</p>
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{post.community}</p>
                <p className="text-xs text-zinc-500">Score {getHotScore(post)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </aside>
  )
}
