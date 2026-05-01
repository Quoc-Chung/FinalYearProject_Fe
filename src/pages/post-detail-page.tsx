import { Navigate, useLocation, useParams } from "react-router-dom"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { PostDetailContent } from "@/components/client/post/post-detail-content"
import { SellerInfoPanel } from "@/components/client/post/seller-info-panel"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import {
  commentsByPostId,
  getPostById,
  sellerProfile,
} from "@/components/client/post/mock-data"

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const location = useLocation()
  const post = getPostById(Number(postId))

  if (!post) {
    return <Navigate to="/" replace />
  }

  const comments = commentsByPostId[post.id] ?? []
  const shouldFocusCommentInput = Boolean(
    (location.state as { focusCommentInput?: boolean } | null)?.focusCommentInput,
  )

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
          comments={comments}
          focusCommentInput={shouldFocusCommentInput}
        />
      </div>
      <SellerInfoPanel seller={sellerProfile} />
    </main>
  )
}
