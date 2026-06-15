import { Navigate, useLocation, useParams } from "react-router-dom"
import { useEffect, useState } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { PostDetailContent } from "@/components/client/post/post-detail-content"
import { SellerInfoPanel } from "@/components/client/post/seller-info-panel"
import postAPI, { type Post as ApiPost, type Post, type PostSellerInfo } from "@/api/post/postAPI"
import type { Post as CardPost, SellerProfile } from "@/components/client/post/types"
import { useAppSelector } from "@/store"

function formatPrice(price: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

function formatTimeAgo(dateStr: string | null | undefined): string {
  if (!dateStr) return "vừa xong";
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "vừa xong";
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function mapApiPostToCardPost(apiPost: ApiPost): CardPost {
  return {
    id: apiPost.postId,
    community: apiPost.author.fullName,
    author: apiPost.author.fullName,
    time: formatTimeAgo(apiPost.approvedAt ?? apiPost.createdAt),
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
    listingStatus:
      apiPost.status === "APPROVED" ? "active" : apiPost.status === "SOLD" ? "sold" : "hidden",
    images: apiPost.images || [],
    apiStatus: apiPost.status,
  }
}

function mapApiSellerToProfile(sellerInfo: PostSellerInfo): SellerProfile {
  return {
    sellerUserId: sellerInfo.userId,
    name: sellerInfo.username,
    subtitle: sellerInfo.email,
    memberSince: sellerInfo.createDate,
    verified: true,
    topSeller: sellerInfo.trustScore >= 8,
    totalDeals: Math.floor(Math.random() * 50) + 1,
    stats: [
      { label: "Đánh giá", value: sellerInfo.rating.toFixed(1) },
      { label: "Số bài đăng", value: String(sellerInfo.postSellerList?.length || 0) },
      { label: "Theo dõi", value: String(Math.floor(sellerInfo.countFlow)) },
    ],
    location: sellerInfo.addressLine,
    responseTime: `Phản hồi ${Math.round(sellerInfo.responseRate * 100)}%`,
    avatarUrl: sellerInfo.avatarUrl,
    rating: sellerInfo.rating,
    responseRate: sellerInfo.responseRate,
    trustScore: sellerInfo.trustScore,
    countFollow: sellerInfo.countFlow,
    postSellerList: sellerInfo.postSellerList?.map((p) => ({
      postId: p.postId,
      title: p.title,
      price: p.price,
      formattedPrice: p.formattedPrice,
      thumbnailUrl: p.thumbnailUrl,
      mediaType: p.mediaType,
      countReaction: p.countReaction,
      countComment: p.countComment,
      postedAt: p.postedAt,
    })),
  }
}

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const location = useLocation()
  const [post, setPost] = useState<CardPost | null>(null)
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [sellerLoading, setSellerLoading] = useState(true)
  const [authorUserId, setAuthorUserId] = useState<number | null>(null)
  const currentUser = useAppSelector((state) => state.auth.user)
  const shouldFocusCommentInput = Boolean(
    (location.state as { focusCommentInput?: boolean } | null)?.focusCommentInput,
  )

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setSellerLoading(true)
        const postResponse = await postAPI.getPostById(Number(postId))

        if (postResponse.data && postResponse.data.length > 0) {
          const apiPost = postResponse.data[0]
          setAuthorUserId(apiPost.author.userId)
          const mapped = mapApiPostToCardPost(apiPost)
          setPost(mapped)

          setSellerLoading(true)
          try {
            const sellerResponse = await postAPI.getPostDetailUser(apiPost.postId)
            if (sellerResponse.data && sellerResponse.data.length > 0) {
              const mappedSeller = mapApiSellerToProfile(sellerResponse.data[0])
              setSellerProfile(mappedSeller)
            }
          } catch (sellerError) {
            console.error("Failed to fetch seller info:", sellerError)
          } finally {
            setSellerLoading(false)
          }
        }
      } catch (error) {
        console.error("Failed to fetch post:", error)
      } finally {
        setLoading(false)
      }
    }

    if (postId) {
      fetchData()
    }
  }, [postId])
    if (!loading && !post) {
      return <Navigate to="/" replace />
    }
// post-detail-page.tsx

return (
  <main className="mx-auto flex h-[calc(100vh-60px)] w-full max-w-[1500px] gap-1 overflow-hidden px-4 py-4">
    <div className="no-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto pr-1">
      {loading ? (
        <section className="w-full max-w-[820px] space-y-4 pb-4">
          <div className="h-9 w-32 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className="rounded-2xl border border-zinc-200 bg-white/90 p-4 space-y-4 dark:border-zinc-800 dark:bg-zinc-900/90">
            <div className="flex items-center gap-3">
              <div className="size-8 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="space-y-1.5">
                <div className="h-3 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
            <div className="h-7 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-[420px] animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-6 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        </section>
      ) : post ? (
        <PostDetailContent
          post={post}
          postId={Number(postId)}
          focusCommentInput={shouldFocusCommentInput}
        />
      ) : (
        <Navigate to="/" replace />
      )}
    </div>
    <SellerInfoPanel 
      seller={sellerProfile} 
      isLoading={sellerLoading}
      isOwnPost={currentUser?.userId === authorUserId}
    />
  </main>
)
}
