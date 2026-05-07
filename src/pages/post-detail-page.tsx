import { Navigate, useLocation, useParams } from "react-router-dom"
import { useEffect, useState } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { PostDetailContent } from "@/components/client/post/post-detail-content"
import { SellerInfoPanel } from "@/components/client/post/seller-info-panel"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import { sellerProfile } from "@/components/client/post/mock-data"
import postAPI, { type Post as ApiPost } from "@/api/post/postAPI"
import type { Post as CardPost, PostComment } from "@/components/client/post/types"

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
    listingStatus:
      apiPost.status === "APPROVED" ? "active" : apiPost.status === "SOLD" ? "sold" : "hidden",
    images: apiPost.images || [],
  }
}

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const location = useLocation()
  const [post, setPost] = useState<CardPost | null>(null)
  const [loading, setLoading] = useState(true)
  const shouldFocusCommentInput = Boolean(
    (location.state as { focusCommentInput?: boolean } | null)?.focusCommentInput,
  )

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true)
        const response = await postAPI.getPostById(Number(postId))
        if (response.data && response.data.length > 0) {
          const mapped = mapApiPostToCardPost(response.data[0])
          setPost(mapped)
        }
      } catch (error) {
        console.error("Failed to fetch post:", error)
      } finally {
        setLoading(false)
      }
    }
    if (postId) {
      fetchPost()
    }
  }, [postId])

  if (loading) {
    return (
      <main className="mx-auto flex h-[calc(100vh-60px)] w-full max-w-[1380px] gap-6 overflow-hidden px-4 py-4">
        <LeftSidebar
          discoverItems={discoverItems}
          categoryItems={categoryItems}
          mineItems={mineItems}
          helpItems={helpItems}
        />
        <div className="no-scrollbar flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-y-auto pr-1">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-400" />
        </div>
        <SellerInfoPanel seller={sellerProfile} />
      </main>
    )
  }

  if (!post) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="mx-auto flex h-[calc(100vh-60px)] w-full max-w-[1380px] gap-6 overflow-hidden px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItems}
        categoryItems={categoryItems}
        mineItems={mineItems}
        helpItems={helpItems}
      />
      <div className="no-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto pr-1">
        <PostDetailContent
          post={post}
          comments={[]}
          focusCommentInput={shouldFocusCommentInput}
        />
      </div>
      <SellerInfoPanel seller={sellerProfile} />
    </main>
  )
}
