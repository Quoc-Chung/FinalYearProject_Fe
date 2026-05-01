import { PostCard } from "@/components/client/post/post-card"
import type { Post } from "@/components/client/post/types"
import { Sparkles } from "lucide-react"

type SavedCollection = "all" | "want_to_buy" | "compare_later"

interface SavedPostRecord {
  postId: number
  savedAtLabel: string
  savedDaysAgo: number
  collection: SavedCollection
  post: Post
}

interface SavedPostsListProps {
  posts: SavedPostRecord[]
}

export function SavedPostsList({ posts }: SavedPostsListProps) {
  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-14 text-center">
        <p className="text-sm font-medium text-zinc-200">Không có bài đã lưu phù hợp</p>
        <p className="mt-1 text-sm text-zinc-500">
          Hãy thử đổi từ khóa, bộ lọc nhóm lưu hoặc tắt lọc thời gian gần đây.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-1.5 text-xs text-zinc-500">
        <Sparkles className="size-3.5" />
        Hiển thị {posts.length} bài đã lưu.
      </p>
      {posts.map((item) => (
        <div key={item.post.id} className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs text-zinc-500">{item.savedAtLabel}</p>
            <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-300">
              {item.collection === "want_to_buy" ? "Muốn mua" : "So sánh sau"}
            </span>
          </div>
          <PostCard post={item.post} />
        </div>
      ))}
    </div>
  )
}
