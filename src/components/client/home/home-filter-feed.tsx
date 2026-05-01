import { Grid2X2, List, SlidersHorizontal } from "lucide-react"
import { PostCard } from "@/components/client/post/post-card"
import type { Post } from "@/components/client/post/types"

type HomeFilterFeedProps = {
  posts: Post[]
}

export function HomeFilterFeed({ posts }: HomeFilterFeedProps) {
  return (
    <section className="w-full max-w-[720px] space-y-3">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 text-xs text-zinc-300"
          >
            <SlidersHorizontal className="size-3.5" />
          </button>
          <button
            type="button"
            className="inline-flex h-8 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 text-xs text-zinc-300"
          >
            T
          </button>

          <div className="ml-auto inline-flex items-center gap-2">
            <span className="text-xs text-zinc-400">Sắp xếp:</span>
            <select className="h-8 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 text-xs font-medium text-zinc-100 outline-none">
              <option>Mới nhất</option>
              <option>Giá tăng dần</option>
              <option>Giá giảm dần</option>
              <option>Nhiều lượt thích</option>
            </select>
          </div>

          <div className="inline-flex items-center overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950">
            <button type="button" className="grid h-8 w-8 place-items-center border-r border-zinc-700 text-zinc-200">
              <Grid2X2 className="size-3.5" />
            </button>
            <button type="button" className="grid h-8 w-8 place-items-center text-zinc-500">
              <List className="size-3.5" />
            </button>
          </div>
        </div>
        <p className="text-sm text-zinc-300">Tìm thấy {posts.length} sản phẩm</p>
      </div>

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  )
}
