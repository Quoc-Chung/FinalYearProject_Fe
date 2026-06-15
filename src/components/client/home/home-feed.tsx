import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { PostCard } from "@/components/client/post/post-card"
import postAPI, { type Post as ApiPost, type AuthorInfo } from "@/api/post/postAPI"
import type { Post as CardPost } from "@/components/client/post/types"
import { Skeleton } from "@/components/ui/skeleton"
import type { RootState } from "@/store/store"

function formatPrice(price: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

function mapApiPostToCardPost(apiPost: ApiPost): CardPost & { authorInfo: AuthorInfo } {
  const formatTime = (dateStr: string | null | undefined) => {
    if (!dateStr) return "Vừa xong"
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)
    if (days > 0) return `${days} ngày trước`
    if (hours > 0) return `${hours} giờ trước`
    return "Vừa xong"
  }

  const getConditionBadge = (grade: string) => {
    const badges: Record<string, string> = {
      NEW: "Mới",
      LIKE_NEW: "Like new",
      GOOD: "Tốt",
      FAIR: "Trung bình",
      POOR: "Kém",
    }
    return badges[grade] || grade
  }

  return {
    id: apiPost.postId,
    community: apiPost.author.fullName,
    author: apiPost.author.fullName,
    authorInfo: apiPost.author,
    time: formatTime(apiPost.approvedAt),
    title: apiPost.title,
    price: formatPrice(apiPost.price),
    oldPrice: apiPost.originalPrice > apiPost.price ? formatPrice(apiPost.originalPrice) : "",
    location: apiPost.address.fullAddress,
    city: apiPost.address.city,
    likes: 0,
    comments: apiPost.commentCount ?? 0,
    commentCount: apiPost.commentCount,
    shares: 0,
    tags: apiPost.tags || [],
    conditionBadges: [getConditionBadge(apiPost.conditionGrade)],
    description: apiPost.description,
    avatarSrc: apiPost.author.avatarUrl || undefined,
    avatarFallback: apiPost.author.fullName.slice(0, 2).toUpperCase(),
    listingStatus: apiPost.status === "APPROVED" ? "active" : apiPost.status === "SOLD" ? "sold" : "hidden",
    apiStatus: apiPost.status,
    images: apiPost.images || [],
  }
}
function PostCardSkeleton() {
  return (
    <div className="w-full rounded-2xl border border-zinc-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-28 bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-3 w-20 bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <Skeleton className="ml-auto h-8 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {/* Title */}
      <Skeleton className="mb-3 h-7 w-3/4 bg-zinc-200 dark:bg-zinc-800" />

      {/* Media grid */}
      <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
        <Skeleton className="h-full rounded-none rounded-l-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="grid grid-rows-2 gap-2 p-2">
          <Skeleton className="h-full rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-full rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>

      {/* Price */}
      <div className="mb-3 flex items-center gap-2">
        <Skeleton className="h-7 w-28 bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-6 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {/* Description */}
      <div className="mb-2 space-y-1.5">
        <Skeleton className="h-3.5 w-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-3.5 w-5/6 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {/* Location */}
      <Skeleton className="mb-4 h-3 w-36 bg-zinc-200 dark:bg-zinc-800" />

      {/* Tags */}
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-7 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-7 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-7 w-14 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Skeleton className="h-10 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-10 w-28 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-10 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-10 w-32 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </div>
  )
}
interface HomeFeedProps {
  selectedCategoryId?: number | null
  onPostsLoaded?: (posts: CardPost[]) => void
}

export function HomeFeed({ selectedCategoryId, onPostsLoaded }: HomeFeedProps) {
  const [posts, setPosts] = useState<CardPost[]>([])
  const [loading, setLoading] = useState(true)
  const keyword = useSelector((state: RootState) => state.search.keyword)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true)
        let response
        if (keyword) {
          response = await postAPI.getAllApprovedPosts({ keyword })
        } else if (selectedCategoryId) {
          response = await postAPI.searchPostsByCategory(selectedCategoryId)
        } else {
          response = await postAPI.getAllApprovedPosts()
        }
        const mappedPosts = response.map(mapApiPostToCardPost)
        setPosts(mappedPosts)
        onPostsLoaded?.(mappedPosts)
      } catch (error) {
        console.error("Failed to fetch posts:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [selectedCategoryId, keyword])

  if (loading) {
    return (
      <section className="w-full max-w-[820px] space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </section>
    )
  }

  if (posts.length === 0) {
    return (
      <section className="w-full max-w-[820px]">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white/80 py-16 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-4 text-5xl">📦</div>
          <p className="text-zinc-600 dark:text-zinc-400">Không có bài viết nào</p>
          <p className="text-xs text-zinc-500 mt-1 dark:text-zinc-500">trong danh mục này</p>
        </div>
      </section>
    )
  }

  return (
    <section className="w-full max-w-[820px] space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  )
}
