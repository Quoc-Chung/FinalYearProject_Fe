import { Image as ImageIcon, MessageCircle, Share2, ShieldCheck, Smartphone, Star, ThumbsUp, X } from "lucide-react"
import { useState, type MouseEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import type { Post } from "@/components/client/post/types"

type MockReview = {
  id: number
  name: string
  avatar: string
  locationTime: string
  rating: number
  content: string
  images?: string[]
}

type ReactionOption = {
  id: "like" | "love" | "haha" | "wow" | "sad"
  emoji: string
  label: string
}

const reactionOptions: ReactionOption[] = [
  { id: "like", emoji: "👍", label: "Thích" },
  { id: "love", emoji: "❤️", label: "Yêu thích" },
  { id: "haha", emoji: "😂", label: "Haha" },
  { id: "wow", emoji: "😮", label: "Wow" },
  { id: "sad", emoji: "😢", label: "Buồn" },
]

const mockSellerReviews: MockReview[] = [
  {
    id: 1,
    name: "phamthao_tech",
    avatar: "https://i.pravatar.cc/80?img=47",
    locationTime: "Ha Noi • 2 gio truoc",
    rating: 5,
    content: "Hang dung mo ta, may dep va pin dung nhu bai dang. Ban giao hang rat nhiet tinh.",
    images: [
      "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=640&q=80",
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=640&q=80",
    ],
  },
  {
    id: 2,
    name: "hoangvu98",
    avatar: "https://i.pravatar.cc/80?img=22",
    locationTime: "TP.HCM • 1 ngay truoc",
    rating: 4,
    content: "Dong goi can than, test may on. Gia hop ly so voi tinh trang thuc te.",
  },
  {
    id: 3,
    name: "linhnguyen.review",
    avatar: "https://i.pravatar.cc/80?img=32",
    locationTime: "Da Nang • 3 ngay truoc",
    rating: 5,
    content: "Seller uy tin, tra loi nhanh, giao dich vui ve. Se quay lai ung ho tiep.",
    images: ["https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=640&q=80"],
  },
]

export function PostCard({ post }: { post: Post }) {
  const navigate = useNavigate()
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false)
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false)
  const [activeReviewTab, setActiveReviewTab] = useState<"write" | "view">("write")
  const [selectedRating, setSelectedRating] = useState(0)
  const [showReactionPicker, setShowReactionPicker] = useState(false)
  const [selectedReaction, setSelectedReaction] = useState<ReactionOption["id"] | null>(null)
  const [reactionCount, setReactionCount] = useState(post.likes)

  const handleNavigateToDetail = () => {
    navigate(`/post/${post.id}`)
  }

  const stopBubbling = (event: MouseEvent) => {
    event.stopPropagation()
  }

  const handleOpenReviewDialog = (event: MouseEvent) => {
    stopBubbling(event)
    setActiveReviewTab("write")
    setIsReviewDialogOpen(true)
  }

  const handleOpenComments = (event: MouseEvent) => {
    stopBubbling(event)
    navigate(`/post/${post.id}#comments`, { state: { focusCommentInput: true } })
  }

  const handleOpenShareDialog = (event: MouseEvent) => {
    stopBubbling(event)
    setIsShareDialogOpen(true)
  }

  const handleConfirmShare = (event: MouseEvent) => {
    stopBubbling(event)
    setIsShareDialogOpen(false)
  }

  const handleSelectReaction = (event: MouseEvent, reactionId: ReactionOption["id"]) => {
    stopBubbling(event)
    setSelectedReaction((prev) => {
      if (prev === null) {
        setReactionCount((count) => count + 1)
      }
      return reactionId
    })
    setShowReactionPicker(false)
  }

  const listingStatus = post.listingStatus ?? "active"
  const listingLabel =
    listingStatus === "sold" ? "Đã bán" : listingStatus === "hidden" ? "Đã ẩn" : "Đang bán"
  const listingButtonClass =
    listingStatus === "sold"
      ? "border-zinc-600 bg-zinc-800/80 text-zinc-300"
      : listingStatus === "hidden"
        ? "border-amber-700/60 bg-amber-950/40 text-amber-200"
        : "border-zinc-700 bg-zinc-950 text-zinc-100 hover:bg-zinc-800"

  return (
    <article
      className="w-full cursor-pointer rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.8)] transition-colors hover:border-zinc-700"
      onClick={handleNavigateToDetail}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          handleNavigateToDetail()
        }
      }}
    >
      <header className="mb-3 flex items-center gap-3">
        <Avatar className="size-8 border border-zinc-700/80">
          {post.avatarSrc ? (
            <AvatarImage src={post.avatarSrc} alt={post.author} />
          ) : null}
          <AvatarFallback>{post.avatarFallback}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-100">{post.community}</p>
          <p className="text-xs text-zinc-400">Hà Nội • {post.time}</p>
        </div>
        <Button
          variant="outline"
          className={["ml-auto rounded-full px-4 text-xs", listingButtonClass].join(" ")}
          onClick={stopBubbling}
        >
          {listingLabel}
        </Button>
      </header>

      <h2 className="mb-3 text-[22px] leading-[1.35] font-semibold text-zinc-50">
        {post.title}
      </h2>

      <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="flex items-center justify-center bg-zinc-900">
          <div className="rounded-xl bg-zinc-800 p-4">
            <Smartphone className="size-7 text-indigo-300" />
          </div>
        </div>
        <div className="grid grid-rows-2 gap-2 p-2">
          <div className="flex items-center justify-center rounded-lg bg-zinc-900">
            <ImageIcon className="size-5 text-emerald-300" />
          </div>
          <div className="flex items-center justify-center rounded-lg bg-zinc-900">
            <ThumbsUp className="size-5 text-amber-300" />
          </div>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-2xl font-semibold text-emerald-400">{post.price}</span>
        <span className="text-sm text-zinc-500 line-through">{post.oldPrice}</span>
        {post.conditionBadges.map((badge) => (
          <span
            key={badge}
            className="rounded-full bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-300"
          >
            {badge}
          </span>
        ))}
      </div>

      <p className="mb-2 text-sm leading-relaxed text-zinc-200">{post.description}</p>
      <p className="mb-4 text-xs text-zinc-400">Địa điểm: {post.location}</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200"
          >
            {tag}
          </span>
        ))}
      </div>

      <footer className="flex flex-wrap items-center gap-2">
        <div className="relative">
          {showReactionPicker ? (
            <div className="absolute bottom-[calc(100%+8px)] left-0 z-20 flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 p-1.5 shadow-xl">
              {reactionOptions.map((reaction) => (
                <button
                  key={reaction.id}
                  type="button"
                  title={reaction.label}
                  onClick={(event) => handleSelectReaction(event, reaction.id)}
                  className="grid size-8 place-items-center rounded-full text-lg transition hover:bg-zinc-800"
                >
                  {reaction.emoji}
                </button>
              ))}
            </div>
          ) : null}
          <Button
            variant="outline"
            className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
            onClick={(event) => {
              stopBubbling(event)
              setShowReactionPicker((prev) => !prev)
            }}
          >
            <ThumbsUp className="mr-1 size-4" />
            {selectedReaction ? reactionOptions.find((item) => item.id === selectedReaction)?.emoji : null}{" "}
            {reactionCount}
          </Button>
        </div>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
          onClick={handleOpenComments}
        >
          <MessageCircle className="mr-1 size-4" />
          {post.comments} bình luận
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
          onClick={handleOpenShareDialog}
        >
          <Share2 className="mr-1 size-4" />
          Chia sẻ
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
          onClick={handleOpenReviewDialog}
        >
          <ShieldCheck className="mr-1 size-4" />
          Đánh giá & uy tín
        </Button>
      </footer>

      <Dialog
        open={isReviewDialogOpen}
        onOpenChange={(open) => {
          setIsReviewDialogOpen(open)
          if (open) setActiveReviewTab("write")
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-[720px] gap-0 overflow-hidden border border-zinc-700 bg-zinc-900 p-0 text-zinc-100 sm:max-w-[720px]"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="border-b border-zinc-800 p-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-10 border border-zinc-700">
                <AvatarImage src="https://i.pravatar.cc/100?img=15" alt={post.author} />
                <AvatarFallback>TN</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold text-zinc-100">minhhoang.dev</p>
                <p className="text-xs text-zinc-400">Đánh giá & uy tín người bán</p>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewDialogOpen(false)}
                className="ml-auto rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
                aria-label="Đóng"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveReviewTab("write")}
                className={[
                  "rounded-lg border px-3 py-1.5 text-sm transition",
                  activeReviewTab === "write"
                    ? "border-zinc-100 bg-zinc-100 text-zinc-900"
                    : "border-zinc-700 text-zinc-300 hover:bg-zinc-800",
                ].join(" ")}
              >
                Viết đánh giá
              </button>
              <button
                type="button"
                onClick={() => setActiveReviewTab("view")}
                className={[
                  "rounded-lg border px-3 py-1.5 text-sm transition",
                  activeReviewTab === "view"
                    ? "border-zinc-100 bg-zinc-100 text-zinc-900"
                    : "border-zinc-700 text-zinc-300 hover:bg-zinc-800",
                ].join(" ")}
              >
                Xem đánh giá ({mockSellerReviews.length})
              </button>
            </div>
          </div>

          {activeReviewTab === "write" ? (
            <div className="space-y-4 p-4">
              <div>
                <p className="mb-2 text-sm font-medium text-zinc-100">Bạn đánh giá người bán này thế nào?</p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSelectedRating(value)}
                      className="rounded-md border border-zinc-700 p-1.5 transition hover:bg-zinc-800"
                    >
                      <Star
                        className={[
                          "size-6",
                          selectedRating >= value ? "fill-amber-300 text-amber-300" : "text-zinc-500",
                        ].join(" ")}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-zinc-100">Nhận xét nhanh</p>
                <div className="flex flex-wrap gap-2">
                  {["Giao dịch nhanh", "Hàng đúng mô tả", "Nhiệt tình", "Giá hợp lý", "Uy tín cao"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-zinc-100">Nhận xét chi tiết</p>
                <Textarea
                  placeholder="Chia sẻ trải nghiệm của bạn với người bán này..."
                  className="min-h-28 resize-none border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
                />
                <p className="mt-1 text-right text-[11px] text-zinc-500">0/500</p>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-zinc-800 pt-4">
                <Button
                  variant="outline"
                  className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                  onClick={() => setIsReviewDialogOpen(false)}
                >
                  Huỷ
                </Button>
                <Button className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300">Gửi đánh giá</Button>
              </div>
            </div>
          ) : (
            <div className="max-h-[440px] space-y-3 overflow-y-auto p-4">
              {mockSellerReviews.map((review) => (
                <article key={review.id} className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3">
                  <div className="mb-2 flex items-start gap-2.5">
                    <Avatar className="size-8 border border-zinc-700">
                      <AvatarImage src={review.avatar} alt={review.name} />
                      <AvatarFallback>{review.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-zinc-100">{review.name}</p>
                      <p className="text-xs text-zinc-500">{review.locationTime}</p>
                    </div>
                  </div>

                  <div className="mb-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        className={[
                          "size-4",
                          review.rating >= value ? "fill-amber-300 text-amber-300" : "text-zinc-600",
                        ].join(" ")}
                      />
                    ))}
                  </div>

                  <p className="text-sm leading-6 text-zinc-200">{review.content}</p>

                  {review.images?.length ? (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {review.images.map((imageUrl) => (
                        <img
                          key={imageUrl}
                          src={imageUrl}
                          alt="Ảnh minh chứng đánh giá"
                          className="h-20 w-full rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={isShareDialogOpen}
        onOpenChange={(open) => {
          setIsShareDialogOpen(open)
        }}
      >
        <DialogContent
          className="max-w-md border border-zinc-700 bg-zinc-900 text-zinc-100"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="space-y-3">
            <p className="text-lg font-semibold text-zinc-50">Xác nhận chia sẻ bài viết</p>
            <p className="text-sm text-zinc-400">
              Bạn có muốn chia sẻ bài{" "}
              <span className="font-medium text-zinc-200">{post.title}</span> không?
            </p>
            <div className="rounded-xl border border-zinc-700 bg-zinc-950/70 p-3">
              <p className="text-xs text-zinc-500">Link bài viết</p>
              <p className="truncate text-sm text-zinc-200">{`${window.location.origin}/post/${post.id}`}</p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                onClick={(event) => {
                  stopBubbling(event)
                  setIsShareDialogOpen(false)
                }}
              >
                Hủy
              </Button>
              <Button
                className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300"
                onClick={handleConfirmShare}
              >
                Xác nhận chia sẻ
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  )
}
