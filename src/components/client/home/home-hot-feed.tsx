import { Flame, TrendingUp } from "lucide-react"
import { PostCard } from "@/components/client/post/post-card"
import type { Post } from "@/components/client/post/types"

type HomeHotFeedProps = {
  posts: Post[]
}

const getHotScore = (post: Post) => post.likes * 2 + post.comments * 3 + post.shares * 4

export function HomeHotFeed({ posts }: HomeHotFeedProps) {
  const hotPosts = [...posts].sort((a, b) => getHotScore(b) - getHotScore(a))
  const topScore = hotPosts[0] ? getHotScore(hotPosts[0]) : 0

  // Hiển thị danh sách các bài đăng hot 
  return (
    <section className="w-full max-w-[720px] space-y-4">
      <div className="rounded-2xl border border-rose-500/30 bg-linear-to-r from-rose-600/20 via-orange-500/10 to-zinc-900 p-4">
        <div className="mb-2 flex items-center gap-2 text-rose-300">
          <Flame className="size-4" />
          <p className="text-xs font-semibold tracking-[0.08em] uppercase">Bảng xếp hạng nóng</p>
        </div>
        <h2 className="text-2xl font-bold text-zinc-50">Bài đăng hot hôm nay</h2>
        <p className="mt-1 text-sm text-zinc-300">Ưu tiên bài có lượt thích, bình luận và chia sẻ cao trong ngày.</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-200">
          <TrendingUp className="size-3.5 text-emerald-300" />
          Điểm hot cao nhất: {topScore}
        </div>
      </div>

      {hotPosts.map((post, index) => (
        <div
          key={post.id}
          className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-2 shadow-[0_18px_30px_-24px_rgba(0,0,0,0.9)]"
        >
          <div className="mb-2 flex items-center gap-2 px-2">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-rose-500/20 text-xs font-semibold text-rose-300">
              #{index + 1}
            </span>
            <p className="text-xs text-zinc-400">Hot score: {getHotScore(post)}</p>
          </div>
          <PostCard post={post} />
        </div>
      ))}
    </section>
  )
}
