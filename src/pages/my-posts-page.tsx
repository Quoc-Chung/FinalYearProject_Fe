import { useEffect, useMemo, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  FilterBar,
  PostList,
} from "@/components/client/my-posts"
import postAPI, { type Post as ApiPost, type AuthorInfo } from "@/api/post/postAPI"
import type { Post as CardPost } from "@/components/client/post/types"
import { Skeleton } from "@/components/ui/skeleton"
import type { Post } from "@/components/client/post/types"
import { useDebounce } from "@/hooks/useDebounce"
type ListTab = "PENDING" | "APPROVED" | "REJECTED" | "SOLD" | "HIDDEN" | "VIOLATION"
type TimeFilter = "all" | "1d" | "7d" | "30d"


function PostCardSkeleton() {
  return (
    <div className="w-[820px] ml-2 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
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
    if (!dateStr) return "Vừa xong";
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days} ngày trước`;
    if (hours > 0) return `${hours} giờ trước`;
    return "Vừa xong";
  };

  const time = apiPost.approvedAt
    ? formatTime(apiPost.approvedAt)
    : apiPost.createdAt
      ? formatTime(apiPost.createdAt)
      : "Vừa xong"

  return {
    id: apiPost.postId,
    community: apiPost.author.fullName,
    author: apiPost.author.fullName,
    authorInfo: apiPost.author,
    time,
    title: apiPost.title,
    price: formatPrice(apiPost.price),
    oldPrice: formatPrice(apiPost.originalPrice),
    location: apiPost.address.fullAddress,
    city: apiPost.address.city,
    likes: 0,
    comments: apiPost.commentCount ?? 0,
    commentCount: apiPost.commentCount,
    shares: 0,
    tags: apiPost.tags || [],
    conditionBadges: [apiPost.conditionGrade],
    description: apiPost.description,
    avatarSrc: apiPost.author.avatarUrl || undefined,
    avatarFallback: apiPost.author.fullName.slice(0, 2).toUpperCase(),
    images: (apiPost.images || []).map((img: any, index: number) => ({
      imageId: img.imageId || index + 1,
      mediaType: img.mediaType || "IMAGE",
      publicUrl: img.publicUrl || img.url || "",
      thumbnailUrl: img.thumbnailUrl || null,
      sortOrder: img.sortOrder ?? index,
      width: img.width || 0,
      height: img.height || 0,
      duration: img.duration || null,
    })),
    rejectedReason: apiPost.rejectedReason || undefined,
    apiStatus: apiPost.status,
    listingStatus:
      apiPost.status === "APPROVED"
        ? "active"
        : apiPost.status === "SOLD"
          ? "sold"
          : "hidden",
  }
}

function daysFromRelativeTime(timeText: string) {
  const text = timeText.toLowerCase().trim()
  if (text.includes("phút") || text.includes("giờ")) return 0
  if (text.includes("hôm qua")) return 1

  const value = Number.parseInt(text.match(/\d+/)?.[0] ?? "0", 10)
  if (text.includes("ngày")) return value
  if (text.includes("tuần")) return value * 7
  if (text.includes("tháng")) return value * 30
  return Number.POSITIVE_INFINITY
}

export function MyPostsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [tab, setTab] = useState<ListTab>("PENDING")
  const [searchKeyword, setSearchKeyword] = useState("")
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all")
  const [myPosts, setMyPosts] = useState<CardPost[]>([])
  const [loading, setLoading] = useState(true)

  const debouncedSearch = useDebounce(searchKeyword, 300)

  useEffect(() => {
    const fetchMyPosts = async () => {
      try {
        setLoading(true)
        const response = await postAPI.getMyPostsByStatus(undefined, debouncedSearch)

        console.log("Response:", response)
        const posts = response.data || []
        const mapped = posts.map(mapApiPostToCardPost)
        setMyPosts(mapped)
      } catch (error) {
        console.error("Failed to fetch my posts:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchMyPosts()
  }, [debouncedSearch])

  const tabFilteredPosts = useMemo(() => {
    return myPosts.filter((p) => p.apiStatus === tab)
  }, [myPosts, tab])

  const filteredPosts = useMemo(() => {
    const normalizedSearch = searchKeyword.trim().toLowerCase()
    const maxDays =
      timeFilter === "all" ? Number.POSITIVE_INFINITY : timeFilter === "1d" ? 1 : timeFilter === "7d" ? 7 : 30

    return tabFilteredPosts.filter((post) => {
      const matchesTitle = normalizedSearch.length === 0 || post.title.toLowerCase().includes(normalizedSearch)
      const matchesTime = daysFromRelativeTime(post.time) <= maxDays
      return matchesTitle && matchesTime
    })
  }, [tabFilteredPosts, searchKeyword, timeFilter])

  const counts = useMemo(() => {
    const pending = myPosts.filter((p) => p.apiStatus === "PENDING").length
    const active = myPosts.filter((p) => p.apiStatus === "APPROVED").length
    const rejected = myPosts.filter((p) => p.apiStatus === "REJECTED").length
    const sold = myPosts.filter((p) => p.apiStatus === "SOLD").length
    const violation = myPosts.filter((p) => p.apiStatus === "VIOLATION").length
    return { pending, active, rejected, sold, violation }
  }, [myPosts])

  useEffect(() => {
    if (location.hash === "#tao-bai-dang") {
      document.getElementById("tao-bai-dang")?.scrollIntoView({ behavior: "smooth" })
    }
  }, [location.hash, location.pathname])

  return (
      <div className="min-w-0 flex-1 space-y-4">
  
        <FilterBar
          tab={tab}
          onTabChange={setTab}
          searchKeyword={searchKeyword}
          onSearchChange={setSearchKeyword}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          counts={counts}
        />

        {loading ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <PostCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <PostList
            posts={filteredPosts as unknown as Post[]}
            postCount={filteredPosts.length}
            showRejectedUI={tab === "REJECTED"}
            showViolationUI={tab === "VIOLATION"}
            onEdit={(postId) => {
              const post = myPosts.find((p) => p.id === postId)
              if (post) {
                navigate(`/edit-post/${postId}`, { state: { post } })
              }
            }}
          />

        )}
      </div>
  )
}
