import { useEffect, useState } from "react"
import { Navigate, useParams } from "react-router-dom"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { CategoryPostsContent } from "@/components/client/category-posts"
import categoryAPI from "@/api/category/categoryAPI"
import postAPI, { type Post as ApiPostResponse, type AuthorInfo } from "@/api/post/postAPI"
import type { Category } from "@/api/category/categoryAPI"
import type { Post as PostUI, PostImage, PostListingStatus } from "@/components/client/post/types"
import { PostCardSkeleton } from "@/components/client/post/post-card-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

function toPostUI(apiPost: ApiPostResponse): PostUI & { authorInfo: AuthorInfo } {
  return {
    id: apiPost.postId,
    title: apiPost.title,
    description: apiPost.description,
    price: `${apiPost.price.toLocaleString("vi-VN")} đ`,
    oldPrice: apiPost.originalPrice > apiPost.price
      ? `${apiPost.originalPrice.toLocaleString("vi-VN")} đ`
      : "",
    location: apiPost.address.fullAddress || `${apiPost.address.district}, ${apiPost.address.city}`,
    likes: apiPost.reactionCount ?? 0,
    likesCount: apiPost.reactionCount ?? 0,
    reactionCount: apiPost.reactionCount,
    topReaction: apiPost.topReaction ?? apiPost.currentUserReaction ?? undefined,
    comments: apiPost.commentCount ?? 0,
    commentCount: apiPost.commentCount,
    shares: 0,
    tags: apiPost.tags ?? [],
    conditionBadges: [apiPost.conditionGrade],
    community: apiPost.category.name,
    author: apiPost.author.fullName,
    authorInfo: apiPost.author,
    time: apiPost.createdAt
      ? new Date(apiPost.createdAt).toLocaleDateString("vi-VN", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "",
    avatarSrc: apiPost.author.avatarUrl ?? undefined,
    avatarFallback: apiPost.author.fullName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2),
    images: apiPost.images as unknown as PostImage[],
    rejectedReason: apiPost.rejectedReason,
    apiStatus: apiPost.status,
    currentUserReaction: apiPost.currentUserReaction ?? undefined,
    listingStatus: apiPost.status as PostListingStatus,
  }
}

export function CategoryPostsPage() {
  const { categoryId } = useParams<{ categoryId: string }>()
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [apiPosts, setApiPosts] = useState<ApiPostResponse[]>([])

  useEffect(() => {
    if (!categoryId) return

    const id = Number(categoryId)
    if (isNaN(id)) {
      setError("ID danh mục không hợp lệ")
      setLoading(false)
      return
    }

    const fetchData = async () => {
      setLoading(true)
      setError(null)
      try {
        const [categoryRes, postsRes] = await Promise.all([
          categoryAPI.getRootCategories(),
          postAPI.searchPostsByCategory(id),
        ])

        if (categoryRes.status.code !== "200" || !categoryRes.data) {
          setError("Không thể tải danh mục")
          setLoading(false)
          return
        }

        const found = categoryRes.data.find((c) => c.categoryId === id)
        if (!found) {
          setError("Không tìm thấy danh mục")
          setLoading(false)
          return
        }

        setCategory(found)
        setApiPosts(postsRes)
      } catch (err) {
        console.error("Failed to fetch category posts:", err)
        setError("Đã xảy ra lỗi khi tải dữ liệu")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [categoryId])

  if (loading) {
    return (
      <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
        <LeftSidebar />
        <section className="min-w-0 flex-1 space-y-4">
          {/* Category header skeleton */}
          <div className="max-w-[1000px] rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/95">
            <Skeleton className="mb-2 h-5 w-24 rounded-full bg-zinc-200 dark:bg-zinc-700" />
            <Skeleton className="mb-2 h-8 w-64 rounded bg-zinc-200 dark:bg-zinc-700" />
            <Skeleton className="h-4 w-80 rounded bg-zinc-200 dark:bg-zinc-700" />
          </div>
          {/* Posts skeleton */}
          <div className="max-w-[1000px] rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <Skeleton className="mb-4 h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="space-y-4">
              <PostCardSkeleton />
              <PostCardSkeleton />
              <PostCardSkeleton />
            </div>
          </div>
        </section>
      </main>
    )
  }

  if (error || !category) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar selectedCategoryId={Number(categoryId)} />
      <section className="min-w-0 flex-1 space-y-4">
        <CategoryPostsContent
          categoryLabel={category.name}
          posts={apiPosts.map(toPostUI)}
        />
      </section>
    </main>
  )
}
