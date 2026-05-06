import { Clock3, Sparkles } from "lucide-react"
import { PostCard } from "@/components/client/post/post-card"
import type { Post } from "@/components/client/post/types"

type HomeNewestFeedProps = {
  posts: Post[]
}

const parseHoursAgo = (timeText: string) => {
  const match = timeText.match(/\d+/)
  if (!match) return Number.MAX_SAFE_INTEGER
  return Number(match[0])
}

export function HomeNewestFeed({ posts }: HomeNewestFeedProps) {
  const newestPosts = [...posts].sort((a, b) => parseHoursAgo(a.time) - parseHoursAgo(b.time))

  // Danh sách các bài đăng mới nhất  
  return (
    <section className="w-full max-w-[720px] space-y-4">
      <div className="rounded-2xl border border-sky-500/30 bg-linear-to-r from-sky-500/15 via-zinc-900 to-zinc-900 p-4">
        <div className="mb-2 flex items-center gap-2 text-sky-300">
          <Clock3 className="size-4" />
          <p className="text-xs font-semibold tracking-[0.08em] uppercase">Dòng thời gian mới nhất</p>
        </div>
        <h2 className="text-2xl font-bold text-zinc-50">Bài đăng mới lên sóng</h2>
        <p className="mt-1 text-sm text-zinc-300">Cập nhật liên tục theo thời gian đăng để bạn không bỏ lỡ deal mới.</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-200">
          <Sparkles className="size-3.5 text-sky-300" />
          Ưu tiên hiển thị bài gần thời điểm hiện tại
        </div>
      </div>

      {newestPosts.map((post, index) => (
        <div
          key={post.id}
          className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-2 shadow-[0_18px_30px_-24px_rgba(0,0,0,0.9)]"
        >
          <div className="mb-2 flex items-center justify-between px-2 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-2 py-0.5">
              <Clock3 className="size-3.5 text-sky-300" />
              {post.time}
            </span>
            <span>Mới #{index + 1}</span>
          </div>
          <PostCard post={post} />
        </div>
      ))}
    </section>
  )
}
