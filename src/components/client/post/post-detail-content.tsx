import { ArrowLeft, Image as ImageIcon, Play, Smartphone, MapPin, Flag, ThumbsUp, Star, X } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useState, useEffect, type MouseEvent } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { PostComments } from "@/components/client/post/post-comments"
import type { Post } from "@/components/client/post/types"
import {
  addReaction,
  updateReaction,
  deleteReaction,
  getReactionReport,
  REACTION_EMOJIS,
  type ReactionType,
  type ReactionCounts,
  type PostReactionReportResponse,
} from "@/api/reaction/reactionAPI"
import { reviewUser, getMyReviews, type ReviewResponse } from "@/api/user-review/userReviewAPI"
import { createReport, REPORT_REASONS, type ReportReason } from "@/api/report/reportAPI"
import {
  createPostReview,
  getPostReviews,
  getPostReviewStats,
  type PostReviewResponse,
  type PostReviewStats,
} from "@/api/post-review/postReviewAPI"
import { toast } from "sonner"
import { useAppSelector } from "@/store/index"

type PostDetailContentProps = {
  post: Post
  postId: number
  focusCommentInput?: boolean
  isLoading?: boolean
}

type ReactionOption = {
  id: ReactionType
  emoji: string
  label: string
}

const reactionOptions: ReactionOption[] = [
  { id: "LIKE", emoji: "👍", label: "Thích" },
  { id: "LOVE", emoji: "❤️", label: "Yêu thích" },
  { id: "HAHA", emoji: "😂", label: "Haha" },
  { id: "WOW", emoji: "😮", label: "Wow" },
  { id: "SAD", emoji: "😢", label: "Buồn" },
  { id: "ANGRY", emoji: "😡", label: "Giận" },
]

export function PostDetailContent({
  post,
  postId,
  focusCommentInput = false,
  isLoading = false,
}: PostDetailContentProps) {
  const navigate = useNavigate()
  const { isAuthenticated } = useAppSelector((state: any) => state.auth)

  // Reaction state
  const [showReactionPicker, setShowReactionPicker] = useState(false)
  const [userReaction, setUserReaction] = useState<ReactionType | null>(
    (post.currentUserReaction as ReactionType) ?? null,
  )
  const [reactionCount, setReactionCount] = useState(post.likes ?? 0)
  const [topReactionEmoji, setTopReactionEmoji] = useState<string | null>(null)
  const [isReacting, setIsReacting] = useState(false)

  // Full reaction report data
  const [reactionReport, setReactionReport] = useState<PostReactionReportResponse | null>(null)
  const [showReactionPanel, setShowReactionPanel] = useState(false)

  // Review state
  const [reviews, setReviews] = useState<PostReviewResponse[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewTab, setReviewTab] = useState<"write" | "view">("write")
  const [selectedRating, setSelectedRating] = useState(0)
  const [reviewComment, setReviewComment] = useState("")
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewStats, setReviewStats] = useState<PostReviewStats | null>(null)

  // Report state
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false)
  const [selectedReportReason, setSelectedReportReason] = useState<ReportReason>("SPAM")
  const [reportDescription, setReportDescription] = useState("")
  const [reportSubmitting, setReportSubmitting] = useState(false)

  // Initialize reaction from post prop (API provides currentUserReaction)
  useEffect(() => {
    if (post.currentUserReaction) {
      setUserReaction(post.currentUserReaction as ReactionType)
    }
  }, [post.currentUserReaction])

  // Fetch reviews
  const fetchReviews = async () => {
    setReviewsLoading(true)
    try {
      const [reviewsRes, statsRes] = await Promise.all([
        getPostReviews(post.id, 1, 20),
        getPostReviewStats(post.id).catch(() => null),
      ])
      setReviews(reviewsRes.data)
      setReviewStats(statsRes)
    } catch (err) {
      console.error("[PostDetail] Failed to fetch reviews:", err)
    } finally {
      setReviewsLoading(false)
    }
  }

  const handleSubmitReport = async () => {
    if (!isAuthenticated) {
      navigate("/sign-in")
      return
    }

    setReportSubmitting(true)
    try {
      await createReport(post.id, selectedReportReason, reportDescription.trim() || undefined)
      toast.success("Đã gửi báo cáo. Quản trị viên sẽ xem xét sớm nhất có thể.")
      setIsReportDialogOpen(false)
      setReportDescription("")
      setSelectedReportReason("SPAM")
    } catch (error: any) {
      toast.error(error?.message || "Gửi báo cáo thất bại")
    } finally {
      setReportSubmitting(false)
    }
  }

  // Fetch reaction report
  const fetchReactionReport = async () => {
    try {
      const reportRes = await getReactionReport(post.id)
      if (reportRes.success && reportRes.data) {
        setReactionReport(reportRes.data)
        setReactionCount(reportRes.data.totalReactions ?? 0)
        const topEmoji = getTopReactionEmoji(reportRes.data.reactionCounts)
        setTopReactionEmoji(topEmoji)
      }
    } catch (error) {
      console.error("[PostDetail] Error fetching reaction report:", error)
    }
  }

  useEffect(() => {
    fetchReactionReport()
    fetchReviews()
  }, [post.id])

  // Helper function to get top reaction emoji
  function getTopReactionEmoji(reactionCounts: ReactionCounts | undefined): string | null {
    if (!reactionCounts) return null
    const entries = Object.entries(reactionCounts)
    const maxEntry = entries.reduce((max, current) =>
      current[1] > max[1] ? current : max
    , ["", 0] as [string, number])
    return maxEntry[1] > 0 ? REACTION_EMOJIS[maxEntry[0] as ReactionType] : null
  }

  // Refresh reaction stats after change
  const refreshReactionStats = async () => {
    await fetchReactionReport()
  }

  const handleSelectReaction = async (
    e: MouseEvent,
    reactionType: ReactionType,
  ) => {
    e.stopPropagation()

    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để thả cảm xúc")
      return
    }

    if (isReacting) return
    setIsReacting(true)
    setShowReactionPicker(false)

    try {
      if (userReaction === null) {
        console.log("[PostDetail] Adding reaction:", reactionType)
        const res = await addReaction(post.id, reactionType)
        console.log("[PostDetail] Add reaction response:", res)
        if (res.success) {
          setUserReaction(reactionType)
          await refreshReactionStats()
        }
      } else if (userReaction === reactionType) {
        console.log("[PostDetail] Removing reaction")
        const res = await deleteReaction(post.id)
        console.log("[PostDetail] Remove reaction response:", res)
        if (res.success) {
          setUserReaction(null)
          await refreshReactionStats()
        }
      } else {
        console.log("[PostDetail] Updating reaction from", userReaction, "to", reactionType)
        const res = await updateReaction(post.id, reactionType)
        console.log("[PostDetail] Update reaction response:", res)
        if (res.success) {
          setUserReaction(reactionType)
          await refreshReactionStats()
        }
      }
    } catch (error) {
      toast.error("Không thể thực hiện thao tác. Vui lòng thử lại")
    } finally {
      setIsReacting(false)
    }
  }

  return (
    <section className="w-full max-w-[820px] space-y-4 pb-4">
      <Button
        variant="ghost"
        className="rounded-full text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        onClick={() => navigate("/")}
      >
        <ArrowLeft className="size-4" />
        Quay lại Home
      </Button>

      <article className="rounded-2xl border border-zinc-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
        <header className="mb-3 flex items-center gap-3">
          <Avatar className="size-8 border border-zinc-200 dark:border-zinc-700/80">
            {post.avatarSrc ? <AvatarImage src={post.avatarSrc} alt={post.author} /> : null}
            <AvatarFallback>{post.avatarFallback}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{post.community}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Hà Nội • {post.time}</p>
          </div>
          <Button
            variant="outline"
            className="ml-auto rounded-full border-zinc-300 bg-white px-4 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Đang bán
          </Button>
        </header>

        <h1 className="mb-3 text-[24px] leading-[1.35] font-semibold text-zinc-900 dark:text-zinc-50">
          {post.title}
        </h1>

        {/* Media Grid - giống MediaGrid trong post-card */}
        <MediaGridForDetail post={post} />

        <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400">{post.price}</span>
          <span className="text-sm text-zinc-500 line-through dark:text-zinc-500">{post.oldPrice}</span>
          {post.conditionBadges.map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-zinc-200 bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {badge}
            </span>
          ))}
        </div>

        <p className="mb-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap">{post.description?.replace(/\\n/g, '\n')}</p>
        <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">Địa điểm: {post.location}</p>

        <div className=" flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-zinc-300 bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Action buttons */}
        <footer className="flex flex-wrap items-center gap-2 pt-4  border-zinc-200 mt-4 dark:border-zinc-800">
          {/* Reaction picker */}
          <div className="relative">
            {showReactionPicker && (
              <div className="absolute bottom-[calc(100%+8px)] left-0 z-20 flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                {reactionOptions.map((reaction) => (
                  <button
                    key={reaction.id}
                    type="button"
                    title={reaction.label}
                    onClick={(e) => handleSelectReaction(e, reaction.id)}
                    className="grid size-9 place-items-center rounded-full text-xl transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {reaction.emoji}
                  </button>
                ))}
              </div>
            )}
          </div>


        </footer>

        {/* Reaction Panel */}
        {showReactionPanel && reactionReport && (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Cảm xúc bài viết</h3>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">{reactionCount} lượt</span>
            </div>

            {/* Reaction breakdown */}
            <div className="mb-4 flex flex-wrap gap-2">
              {reactionOptions.map((reaction) => {
                const count = reactionReport.reactionCounts[reaction.id] ?? 0
                return (
                  <div
                    key={reaction.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-700 dark:bg-zinc-800/50"
                  >
                    <span className="text-sm">{reaction.emoji}</span>
                    <span className="text-xs text-zinc-700 dark:text-zinc-300">{reaction.label}</span>
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">({count})</span>
                  </div>
                )
              })}
            </div>

            {/* Users who reacted */}
            <div className="space-y-3">
              {reactionOptions.map((reaction) => {
                const usersKey = `${reaction.id.toLowerCase()}Users` as keyof PostReactionReportResponse
                const users = reactionReport[usersKey] as Array<{
                  userId: number
                  fullName: string
                  ward: string | null
                  province: string | null
                  avatarUrl: string | null
                  trustScore: number
                }> | undefined

                if (!users || users.length === 0) return null

                return (
                  <div key={reaction.id}>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="text-sm">{reaction.emoji}</span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">{reaction.label}</span>
                    </div>
                    <div className="grid gap-2">
                      {users.map((user) => (
                        <div
                          key={user.userId}
                          className="flex items-center gap-3 rounded-lg border border-zinc-100 bg-zinc-50 p-2 dark:border-zinc-700 dark:bg-zinc-800/50"
                        >
                          <Avatar className="size-8">
                            {user.avatarUrl ? (
                              <AvatarImage src={user.avatarUrl} alt={user.fullName} />
                            ) : null}
                            <AvatarFallback className="text-xs">
                              {user.fullName.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-zinc-800 truncate dark:text-zinc-200">
                              {user.fullName}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-500">
                              {user.province && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="size-3" />
                                  {user.province}
                                </span>
                              )}
                              {user.trustScore > 0 && (
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  Độ tin cậy: {user.trustScore}%
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}

              {reactionCount === 0 && (
                <p className="text-center text-sm text-zinc-500 py-4">
                  Chưa có cảm xúc nào
                </p>
              )}
            </div>
          </div>
        )}
      </article>

      <div id="comments-section">
        <PostComments postId={postId} focusCommentInput={focusCommentInput} reactionReport={reactionReport} userReaction={userReaction} onReportPost={() => setIsReportDialogOpen(true)} />
      </div>

      {/* Report Dialog */}
      <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
        <DialogContent showCloseButton={false} className="sm:max-w-lg gap-0 overflow-hidden border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0 text-zinc-900 dark:text-zinc-100" onClick={(e) => e.stopPropagation()}>
          <div className="border-b border-zinc-200 dark:border-zinc-800 p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-500/20">
                <Flag className="size-5 text-rose-600 dark:text-rose-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Báo cáo bài viết</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Chỉ báo cáo khi bài viết có dấu hiệu vi phạm</p>
              </div>
              <button type="button" onClick={() => setIsReportDialogOpen(false)} className="ml-auto rounded-lg p-2 text-zinc-600 dark:text-zinc-400 transition hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Đóng">
                <X className="size-4" />
              </button>
            </div>
          </div>
          <div className="space-y-3 p-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Chọn lý do báo cáo</p>
              <div className="grid gap-2">
                {REPORT_REASONS.map((reason) => (
                  <button key={reason.value} type="button" onClick={() => setSelectedReportReason(reason.value)} className={["rounded-xl border px-3 py-2 text-left text-sm transition", selectedReportReason === reason.value ? "border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300" : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"].join(" ")}>
                    {reason.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">Mô tả thêm</p>
              <Textarea placeholder="Mô tả ngắn gọn lý do bạn cho rằng bài viết này vi phạm..." className="min-h-28 resize-none border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500" value={reportDescription} onChange={(e) => setReportDescription(e.target.value)} maxLength={1000} />
              <p className="mt-1 text-right text-[11px] text-zinc-600 dark:text-zinc-500">{reportDescription.length}/1000</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              Mỗi người chỉ có thể báo cáo một lần cho mỗi bài viết. Khi đủ 3 báo cáo từ 3 người khác nhau, bài viết sẽ bị ẩn tạm thời để chờ admin xử lý.
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 p-4">
            <Button variant="outline" className="border border-zinc-200 dark:border-zinc-700" onClick={() => setIsReportDialogOpen(false)}>Huỷ</Button>
            <Button className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 dark:bg-red-500 dark:hover:bg-red-600" onClick={handleSubmitReport} disabled={reportSubmitting}>{reportSubmitting ? "Đang gửi..." : "Gửi báo cáo"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}

// MediaGrid cho trang detail - giống MediaGrid trong post-card.tsx
type MediaItem = {
  mediaType?: string
  publicUrl: string
  thumbnailUrl?: string | null
}

function MediaGridForDetail({ post }: { post: Post }) {
  const items: MediaItem[] = post.images ?? []

  const getThumb = (item: MediaItem) =>
    item.mediaType === "VIDEO" ? (item.thumbnailUrl ?? null) : item.publicUrl

  const Cell = ({
    item,
    index,
    className,
    extra,
  }: {
    item: MediaItem
    index: number
    className?: string
    extra?: React.ReactNode
  }) => {
    const thumb = getThumb(item)
    return (
      <div
        className={["relative overflow-hidden cursor-pointer group", className].join(" ")}
      >
        {thumb ? (
          item.mediaType === "VIDEO" ? (
            <video
              src={item.publicUrl}
              controls
              className="absolute inset-0 w-full h-full object-cover"
              poster={item.thumbnailUrl || undefined}
            />
          ) : (
            <img
              src={thumb}
              alt=""
              className="absolute inset-0 w-full h-full object-cover transition duration-200 group-hover:scale-[1.03]"
            />
          )
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-zinc-900">
            <div className="rounded-xl bg-zinc-100 dark:bg-zinc-800 p-4">
              <Smartphone className="size-7 text-indigo-300" />
            </div>
          </div>
        )}
        {item.mediaType === "VIDEO" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition group-hover:bg-black/20">
            <div className="flex size-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm">
              <Play className="size-5 fill-white text-white" />
            </div>
          </div>
        )}
        {extra}
      </div>
    )
  }

  const count = items.length

  if (count === 0) {
    return (
      <div className="mb-4 grid aspect-[21/9] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <div className="flex items-center justify-center bg-white dark:bg-zinc-900 rounded-l-xl">
          <div className="rounded-xl bg-zinc-100 dark:bg-zinc-800 p-4">
            <Smartphone className="size-7 text-indigo-300" />
          </div>
        </div>
        <div className="grid grid-rows-2 gap-2 p-2">
          <div className="flex items-center justify-center rounded-lg bg-white dark:bg-zinc-900">
            <ImageIcon className="size-5 text-emerald-300" />
          </div>
          <div className="flex items-center justify-center rounded-lg bg-white dark:bg-zinc-900">
            <ThumbsUp className="size-5 text-amber-300" />
          </div>
        </div>
      </div>
    )
  }

  if (count === 1) {
    return (
      <div className="mb-4 w-full aspect-[21/9] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <Cell item={items[0]} index={0} className="h-full" />
      </div>
    )
  }

  if (count === 2) {
    return (
      <div className="mb-4 grid aspect-[21/9] grid-cols-2 gap-2 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <Cell item={items[0]} index={0} className="relative rounded-l-xl" />
        <Cell item={items[1]} index={1} className="relative rounded-r-xl" />
      </div>
    )
  }

  if (count === 3) {
    return (
      <div className="mb-4 grid aspect-[21/9] grid-cols-[1.9fr_1fr] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <Cell item={items[0]} index={0} className="relative rounded-l-xl" />
        <div className="grid grid-rows-2 gap-2 p-2">
          <Cell item={items[1]} index={1} className="relative rounded-xl" />
          <Cell item={items[2]} index={2} className="relative rounded-xl" />
        </div>
      </div>
    )
  }

  const remaining = count - 3
  return (
    <div className="mb-4 grid aspect-[21/9] grid-cols-[1.9fr_1fr] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
      <Cell item={items[0]} index={0} className="relative rounded-l-xl" />
      <div className="grid grid-rows-2 gap-2 p-2">
        <Cell item={items[1]} index={1} className="relative rounded-xl" />
        <Cell
          item={items[2]}
          index={2}
          className="relative rounded-xl"
          extra={
            remaining > 0 ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xl font-bold text-white rounded-xl">
                +{remaining}
              </div>
            ) : null
          }
        />
      </div>
    </div>
  )
}
