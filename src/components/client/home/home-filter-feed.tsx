import { Grid2X2, List, SlidersHorizontal, Search } from "lucide-react"
import { useEffect, useState, useCallback } from "react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PostCard } from "@/components/client/post/post-card"
import postAPI, { type Post as ApiPost, type AuthorInfo } from "@/api/post/postAPI"
import { type Post } from "@/components/client/post"
import { getReactionsForPosts, getReactionReport, type ReactionCounts } from "@/api/reaction/reactionAPI"

type SortOption = "newest" | "price_asc" | "price_desc" | "likes"

interface HomeFilterFeedProps {
  initialKeyword?: string
  selectedCategoryId?: number | null
  selectedBrandIds?: number[]
  selectedConditions?: string[]
  minPrice?: string
  maxPrice?: string
  province?: string
  ward?: string
}

function convertApiPostToPost(
  apiPost: ApiPost,
  reactionCount?: number,
  topReaction?: string | null,
): Post & { authorInfo: AuthorInfo } {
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

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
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

  const getListingStatus = (status: string): "active" | "hidden" | "sold" => {
    if (status === "APPROVED") return "active"
    if (status === "PENDING") return "hidden"
    if (status === "SOLD") return "sold"
    return "active"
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
    likes: reactionCount ?? 0,
    likesCount: reactionCount ?? 0,
    topReaction: topReaction ?? undefined,
    comments: apiPost.commentCount ?? 0,
    commentCount: apiPost.commentCount,
    shares: 0,
    tags: apiPost.tags || [],
    conditionBadges: [getConditionBadge(apiPost.conditionGrade)],
    description: apiPost.description,
    avatarSrc: apiPost.author.avatarUrl || undefined,
    avatarFallback: apiPost.author.fullName.slice(0, 2).toUpperCase(),
    images: apiPost.images.map((img) => ({
      publicUrl: img.publicUrl,
      thumbnailUrl: img.thumbnailUrl,
      sortOrder: img.sortOrder,
      mediaType: img.mediaType,
    })),
    rejectedReason: apiPost.rejectedReason,
    apiStatus: apiPost.status,
    listingStatus: getListingStatus(apiPost.status),
    currentUserReaction: apiPost.currentUserReaction ?? undefined,
  }
}

export function HomeFilterFeed({
  initialKeyword = "",
  selectedCategoryId,
  selectedBrandIds = [],
  selectedConditions = [],
  minPrice,
  maxPrice,
  province,
  ward: _ward,
}: HomeFilterFeedProps) {
  const [posts, setPosts] = useState<ApiPost[]>([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState(initialKeyword)
  const [sortBy, setSortBy] = useState<SortOption>("newest")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [reactionCounts, setReactionCounts] = useState<Record<number, { totalReactions: number; topReaction: string | null }>>({})

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await postAPI.getAllApprovedPosts({
        keyword: keyword || undefined,
        categoryId: selectedCategoryId ?? undefined,
        province: province || undefined,
      })
      setPosts(res)
    } catch (err) {
      console.error("Failed to fetch posts:", err)
      setPosts([])
    } finally {
      setLoading(false)
    }
  }, [keyword, selectedCategoryId, province])

  // Helper to calculate top reaction from counts
  const getTopReactionFromCounts = (counts: ReactionCounts): string | null => {
    const entries = Object.entries(counts)
    if (entries.length === 0) return null
    const maxEntry = entries.reduce((max, current) =>
      current[1] > max[1] ? current : max
    , ["", 0] as [string, number])
    return maxEntry[1] > 0 ? maxEntry[0] : null
  }

  const fetchReactionCounts = useCallback(async (postIds: number[]) => {
    if (postIds.length === 0) return
    console.log("[HomeFilterFeed] Fetching reactions for posts:", postIds)


    try {
      const res = await getReactionsForPosts(postIds)
      console.log("[HomeFilterFeed] Batch API response:", res)
      if (res.success && res.data && Object.keys(res.data).length > 0) {
        setReactionCounts(res.data)
        return
      }
    } catch (err) {
      console.log("[HomeFilterFeed] Batch API failed, falling back to individual fetches:", err)
    }

    // Fallback: fetch reactions for each post individually using getReactionReport
    console.log("[HomeFilterFeed] Using individual fetch fallback with getReactionReport")
    const counts: Record<number, { totalReactions: number; topReaction: string | null }> = {}
    await Promise.all(
      postIds.map(async (postId) => {
        try {
          const res = await getReactionReport(postId)
          console.log(`[HomeFilterFeed] getReactionReport for post ${postId}:`, res)
          if (res.success && res.data) {
            const topReaction = getTopReactionFromCounts(res.data.reactionCounts)
            counts[postId] = {
              totalReactions: res.data.totalReactions ?? 0,
              topReaction,
            }
          }
        } catch (err) {
          console.log(`[HomeFilterFeed] getReactionReport failed for post ${postId}:`, err)
        }
      })
    )
    console.log("[HomeFilterFeed] Final reaction counts:", counts)
    setReactionCounts(counts)
  }, [])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  // Fetch reactions when posts change
  useEffect(() => {
    if (posts.length > 0) {
      const postIds = posts.map((p) => p.postId)
      fetchReactionCounts(postIds)
    }
  }, [posts, fetchReactionCounts])

  const filteredPosts = posts.filter((post) => {
    if (selectedBrandIds.length > 0 && !selectedBrandIds.includes(post.brand.brandId)) {
      return false
    }
    if (selectedConditions.length > 0 && !selectedConditions.includes(post.conditionGrade)) {
      return false
    }
    if (minPrice && post.price < Number(minPrice)) {
      return false
    }
    if (maxPrice && post.price > Number(maxPrice)) {
      return false
    }
    return true
  })

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    switch (sortBy) {
      case "price_asc":
        return a.price - b.price
      case "price_desc":
        return b.price - a.price
      case "likes":
        return 0
      case "newest":
      default:
        return new Date(b.approvedAt || 0).getTime() - new Date(a.approvedAt || 0).getTime()
    }
  })

  const convertedPosts: Post[] = sortedPosts.map((post) => {
    const reactionData = reactionCounts[post.postId]
    return convertApiPostToPost(
      post,
      reactionData?.totalReactions,
      reactionData?.topReaction
    )
  })

  return (
    <section className="w-full space-y-3">
      <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-3 dark:border-zinc-800 dark:bg-zinc-900">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-zinc-500" />
          <Input
            placeholder="Tìm kiếm sản phẩm..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="h-9 pl-9 text-xs border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-500 focus-visible:ring-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-2">
          {/* Filter button */}
          <button
            type="button"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50 transition-colors dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800"
            aria-label="Bộ lọc"
          >
            <SlidersHorizontal className="size-3.5" />
          </button>

          {/* Sort */}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-zinc-500 whitespace-nowrap dark:text-zinc-400">Sắp xếp:</span>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
              <SelectTrigger className="h-8 w-[155px] text-xs border-zinc-300 bg-white text-zinc-700 focus:ring-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-zinc-300 bg-white text-zinc-700 text-xs dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                <SelectItem value="newest">Mới nhất</SelectItem>
                <SelectItem value="price_asc">Giá tăng dần</SelectItem>
                <SelectItem value="price_desc">Giá giảm dần</SelectItem>
                <SelectItem value="likes">Nhiều lượt thích</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* View toggle */}
          <div className="flex overflow-hidden rounded-lg border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Dạng lưới"
              aria-pressed={viewMode === "grid"}
              className={`h-8 w-8 grid place-items-center border-r border-zinc-300 transition-colors dark:border-zinc-700 ${
                viewMode === "grid"
                  ? "text-zinc-900 bg-zinc-100 dark:text-zinc-100 dark:bg-zinc-800"
                  : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Grid2X2 className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="Dạng danh sách"
              aria-pressed={viewMode === "list"}
              className={`h-8 w-8 grid place-items-center transition-colors ${
                viewMode === "list"
                  ? "text-zinc-900 bg-zinc-100 dark:text-zinc-100 dark:bg-zinc-800"
                  : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <List className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Tìm thấy {convertedPosts.length} bài đăng phù hợp
        {selectedCategoryId && " "}
        {province && `tại ${province}`}
      </p>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <article key={i} className="rounded-2xl border border-zinc-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
              {/* Header skeleton */}
              <div className="mb-3 flex items-center gap-3">
                <div className="size-8 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                  <div className="h-3 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                </div>
                <div className="h-6 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
              </div>
              {/* Title skeleton */}
              <div className="mb-3 h-6 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              {/* Media skeleton */}
              <div className="mb-3 h-[200px] animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700" />
              {/* Price + badges skeleton */}
              <div className="mb-3 flex items-center gap-3">
                <div className="h-6 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-5 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-5 w-20 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
              </div>
              {/* Description skeleton */}
              <div className="mb-2 space-y-1.5">
                <div className="h-3 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              </div>
              {/* Location skeleton */}
              <div className="mb-3 h-3 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              {/* Tags skeleton */}
              <div className="mb-4 flex gap-2">
                <div className="h-5 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-5 w-20 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-5 w-14 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
              </div>
              {/* Footer skeleton */}
              <div className="flex gap-2">
                <div className="h-9 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-9 w-28 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-9 w-20 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-9 w-32 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
              </div>
            </article>
          ))}
        </div>
      ) : convertedPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 py-16 dark:border-zinc-800 dark:bg-zinc-900/80">
          <Search className="size-12 text-zinc-400 mb-3 dark:text-zinc-500" />
          <p className="text-zinc-600 dark:text-zinc-400">Không tìm thấy sản phẩm nào</p>
          <p className="text-xs text-zinc-500 mt-1 dark:text-zinc-500">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
        </div>
      ) : (
        convertedPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onReactionChange={(postId, newReaction) => {
              setPosts((prevPosts) =>
                prevPosts.map((p) =>
                  p.postId === postId
                    ? { ...p, currentUserReaction: newReaction }
                    : p
                )
              );
            }}
          />
        ))
      )}
    </section>
  )
}
