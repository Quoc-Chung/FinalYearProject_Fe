import { PostCard } from "@/components/client/post/post-card"
import type { Post } from "@/components/client/post/types"
import { Sparkles } from "lucide-react"

interface PostListProps {
  posts: Post[]
  postCount: number
  showRejectedUI?: boolean
  showViolationUI?: boolean
  onEdit?: (postId: number) => void
}

export function PostList({ posts, postCount, showRejectedUI = false, showViolationUI = false, onEdit }: PostListProps) {
  if (posts.length === 0) {
    return (
      <div className="w-[820px] ml-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-200">Không tìm thấy bài đăng phù hợp</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-500">
          Thử đổi từ khóa tiêu đề, bộ lọc thời gian hoặc chọn tab khác.
        </p>
      </div>
    )
  }

  return (
    <section className="w-[820px] ml-2 space-y-4">
      <p className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-500">
        <Sparkles className="size-3.5" />
        Hiển thị {postCount} bài đăng phù hợp.
      </p>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          showRejectedUI={showRejectedUI || showViolationUI}
          onEdit={onEdit}
        />
      ))}
    </section>
  )
}
