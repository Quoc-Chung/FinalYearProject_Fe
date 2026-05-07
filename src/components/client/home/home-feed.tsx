import { useEffect, useState } from "react"
import { PostCard } from "@/components/client/post/post-card"
import postAPI, { type Post as ApiPost } from "@/api/post/postAPI"
import type { Post as CardPost } from "@/components/client/post/types"
import { Skeleton } from "@/components/ui/skeleton"

function formatPrice(price: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

function mapApiPostToCardPost(apiPost: ApiPost): CardPost {
  return {
    id: apiPost.postId,
    community: apiPost.author.fullName,
    author: apiPost.author.fullName,
    time: apiPost.approvedAt
      ? new Date(apiPost.approvedAt).toLocaleDateString("vi-VN")
      : "Vừa xong",
    title: apiPost.title,
    price: formatPrice(apiPost.price),
    oldPrice: formatPrice(apiPost.originalPrice),
    location: apiPost.address.city,
    likes: 0,
    comments: 0,
    shares: 0,
    tags: apiPost.tags || [],
    conditionBadges: [apiPost.conditionGrade],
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
    <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full bg-zinc-800" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-28 bg-zinc-800" />
          <Skeleton className="h-3 w-20 bg-zinc-800" />
        </div>
        <Skeleton className="ml-auto h-8 w-20 rounded-full bg-zinc-800" />
      </div>

      {/* Title */}
      <Skeleton className="mb-3 h-7 w-3/4 bg-zinc-800" />

      {/* Media grid */}
      <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-800">
        <Skeleton className="h-full rounded-none rounded-l-xl bg-zinc-800" />
        <div className="grid grid-rows-2 gap-2 p-2">
          <Skeleton className="h-full rounded-lg bg-zinc-800" />
          <Skeleton className="h-full rounded-lg bg-zinc-800" />
        </div>
      </div>

      {/* Price */}
      <div className="mb-3 flex items-center gap-2">
        <Skeleton className="h-7 w-28 bg-zinc-800" />
        <Skeleton className="h-4 w-20 bg-zinc-800" />
        <Skeleton className="h-6 w-16 rounded-full bg-zinc-800" />
      </div>

      {/* Description */}
      <div className="mb-2 space-y-1.5">
        <Skeleton className="h-3.5 w-full bg-zinc-800" />
        <Skeleton className="h-3.5 w-5/6 bg-zinc-800" />
      </div>

      {/* Location */}
      <Skeleton className="mb-4 h-3 w-36 bg-zinc-800" />

      {/* Tags */}
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-7 w-16 rounded-full bg-zinc-800" />
        <Skeleton className="h-7 w-20 rounded-full bg-zinc-800" />
        <Skeleton className="h-7 w-14 rounded-full bg-zinc-800" />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Skeleton className="h-10 w-20 rounded-full bg-zinc-800" />
        <Skeleton className="h-10 w-28 rounded-full bg-zinc-800" />
        <Skeleton className="h-10 w-20 rounded-full bg-zinc-800" />
        <Skeleton className="h-10 w-32 rounded-full bg-zinc-800" />
      </div>
    </div>
  )
}
export function HomeFeed() {
  const [posts, setPosts] = useState<CardPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true)
        const response = await postAPI.getAllApprovedPosts()
        const mappedPosts = response.map(mapApiPostToCardPost)
        setPosts(mappedPosts)
      } catch (error) {
        console.error("Failed to fetch posts:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  if (loading) {
    return (
      <section className="w-full max-w-[720px] space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </section>
    )
  }
  return (
    <section className="w-full max-w-[720px] space-y-4">
      
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  )
}
