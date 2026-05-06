import { BellRing, Clock3, Radio } from "lucide-react"
import type { Post } from "@/components/client/post/types"

type HomeNewestSidebarProps = {
  posts: Post[]
}

const parseHoursAgo = (timeText: string) => {
  const match = timeText.match(/\d+/)
  if (!match) return Number.MAX_SAFE_INTEGER
  return Number(match[0])
}

export function HomeNewestSidebar({ posts }: HomeNewestSidebarProps) {
  const latestPosts = [...posts].sort((a, b) => parseHoursAgo(a.time) - parseHoursAgo(b.time)).slice(0, 5)

  // Phần bên phải của danh sách bài đăng mới nhất 
  
  return (
    <aside className="hidden w-[320px] shrink-0 xl:block">
      <div className="sticky top-[76px] space-y-3">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="mb-2 flex items-center gap-2 text-sky-300">
            <Radio className="size-4" />
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Realtime feed</p>
          </div>
          <p className="text-2xl font-bold text-zinc-100">{latestPosts.length}</p>
          <p className="text-xs text-zinc-400">Bài đăng mới trong vài giờ gần đây</p>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Clock3 className="size-4 text-sky-300" />
            <p className="text-sm font-semibold text-zinc-100">Vừa đăng gần đây</p>
          </div>
          <div className="space-y-2">
            {latestPosts.map((post) => (
              <div key={post.id} className="rounded-lg bg-zinc-800/70 px-3 py-2">
                <p className="truncate text-sm font-medium text-zinc-100">{post.title}</p>
                <div className="mt-1 flex items-center justify-between text-xs text-zinc-500">
                  <span>{post.community}</span>
                  <span>{post.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="mb-2 flex items-center gap-2">
            <BellRing className="size-4 text-emerald-300" />
            <p className="text-sm font-semibold text-zinc-100">Nhắc deal mới</p>
          </div>
          <p className="text-xs leading-5 text-zinc-400">
            Bật thông báo để nhận cảnh báo khi có bài đăng mới đúng danh mục bạn quan tâm.
          </p>
          <button
            type="button"
            className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
          >
            Bật thông báo mới nhất
          </button>
        </section>
      </div>
    </aside>
  )
}
