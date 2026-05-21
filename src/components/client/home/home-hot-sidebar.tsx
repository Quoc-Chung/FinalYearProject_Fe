import { Flame, MessageCircle, Share2, Trophy } from "lucide-react"
import type { Post } from "@/components/client/post/types"

type HomeHotSidebarProps = {
  posts: Post[]
}

const getHotScore = (post: Post) => post.likes * 2 + post.comments * 3 + post.shares * 4

export function HomeHotSidebar({ posts }: HomeHotSidebarProps) {
  const topAuthors = [...posts]
    .sort((a, b) => getHotScore(b) - getHotScore(a))
    .slice(0, 4)

  // Hiển thị danh sách các bài đăng hot ở bên phải
  return (
    <aside className="hidden w-[350px] shrink-0 xl:block">
      <div className="sticky top-[76px] space-y-3">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="mb-2 flex items-center gap-2 text-rose-300">
            <Flame className="size-4" />
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Nhiệt hôm nay</p>
          </div>
          <p className="text-2xl font-bold text-zinc-100">{posts.length}</p>
          <p className="text-xs text-zinc-400">Bài đăng đang được quan tâm</p>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="size-4 text-amber-300" />
            <p className="text-sm font-semibold text-zinc-100">Top người bán hot</p>
          </div>
          <div className="space-y-2">
            {topAuthors.map((post, index) => (
              <div key={post.id} className="rounded-lg bg-zinc-800/70 px-3 py-2">
                <p className="text-xs text-zinc-400">#{index + 1}</p>
                <p className="truncate text-sm font-medium text-zinc-100">{post.community}</p>
                <p className="text-xs text-zinc-500">Score {getHotScore(post)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <p className="mb-3 text-sm font-semibold text-zinc-100">Tương tác nổi bật</p>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-zinc-800/70 px-3 py-2 text-zinc-300">
              <span className="inline-flex items-center gap-2">
                <MessageCircle className="size-3.5 text-blue-300" />
                Bình luận mới
              </span>
              <span>+142</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-zinc-800/70 px-3 py-2 text-zinc-300">
              <span className="inline-flex items-center gap-2">
                <Share2 className="size-3.5 text-emerald-300" />
                Lượt chia sẻ
              </span>
              <span>+87</span>
            </div>
          </div>
        </section>
      </div>
    </aside>
  )
}
