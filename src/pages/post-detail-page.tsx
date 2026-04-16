import { Navigate, useParams } from "react-router-dom"
import { LeftSidebar } from "@/components/component/home/left-sidebar"
import { PostDetailContent } from "@/components/component/post/post-detail-content"
import { SellerInfoPanel } from "@/components/component/post/seller-info-panel"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/component/home/mock-data"
import {
  commentsByPostId,
  getPostById,
  sellerProfile,
} from "@/components/component/post/mock-data"

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const post = getPostById(Number(postId))

  if (!post) {
    return <Navigate to="/" replace />
  }

  const comments = commentsByPostId[post.id] ?? []

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItems}
        categoryItems={categoryItems}
        mineItems={mineItems}
        helpItems={helpItems}
      />
      <PostDetailContent post={post} comments={comments} />
      <SellerInfoPanel seller={sellerProfile} />
    </main>
  )
}
