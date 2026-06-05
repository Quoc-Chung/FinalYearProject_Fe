import { Filter, Sparkles } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PostCard } from "@/components/client/post/post-card"
import type { Post } from "@/components/client/post/types"

interface CategoryPostsContentProps {
  categoryLabel: string
  posts: Post[]
}

export function CategoryPostsContent({ categoryLabel, posts }: CategoryPostsContentProps) {
  return (
    <>
      <div className=" max-w-[820px] ml-2 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-linear-to-br dark:from-zinc-900/95 dark:to-zinc-950">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          <Filter className="size-3.5" />
          Danh mục
        </div>
        <h1 className=" max-w-[820px] ml-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{categoryLabel}</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Hiển thị các bài đăng liên quan tới danh mục {categoryLabel.toLowerCase()}.
        </p>
      </div>

      <Card className=" max-w-[820px] ml-2 border border-zinc-200 bg-white py-4 dark:border-zinc-800 dark:bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="text-base text-zinc-900 dark:text-zinc-100">Kết quả theo danh mục</CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Tìm thấy {posts.length} bài đăng phù hợp.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {posts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-10 text-center dark:border-zinc-700 dark:bg-zinc-950/50">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">Hiện chưa có bài đăng trong danh mục này</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">Bạn có thể quay lại sau hoặc thử danh mục khác.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                <Sparkles className="size-3.5" />
                Danh sách được lọc tự động theo danh mục bạn chọn.
              </p>
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
