import {
  ChevronDown,
  Copy,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  Search,
  Share2,
  ThumbsUp,
  X,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { PostComment } from "@/components/client/post/types"

type PostCommentsProps = {
  comments: PostComment[]
  focusCommentInput?: boolean
}

type DetailTab = "reactions" | "comments"
type ReactionType = "like" | "love" | "haha" | "wow" | "sad"

type ReactionUser = {
  id: number
  name: string
  avatarSrc: string
  headline: string
  reaction: ReactionType
}

const reactionMeta: Record<ReactionType, { emoji: string; label: string }> = {
  like: { emoji: "👍", label: "Thích" },
  love: { emoji: "❤️", label: "Yêu thích" },
  haha: { emoji: "😂", label: "Haha" },
  wow: { emoji: "😮", label: "Wow" },
  sad: { emoji: "😢", label: "Buồn" },
}

const mockReactionUsers: ReactionUser[] = [
  { id: 1, name: "phamthao_tech", avatarSrc: "https://i.pravatar.cc/80?img=47", headline: "Cầu Giấy, Hà Nội • 4.9★ uy tín", reaction: "like" },
  { id: 2, name: "dealhunter_88", avatarSrc: "https://i.pravatar.cc/80?img=12", headline: "Đống Đa, Hà Nội • Chuyên săn deal", reaction: "like" },
  { id: 3, name: "hy_nohks", avatarSrc: "https://i.pravatar.cc/80?img=30", headline: "Nam Từ Liêm • Thành viên từ 2023", reaction: "like" },
  { id: 4, name: "contractnational2680", avatarSrc: "https://i.pravatar.cc/80?img=5", headline: "Hai Bà Trưng • Mua bán minh bạch", reaction: "love" },
  { id: 5, name: "ngocanh.store", avatarSrc: "https://i.pravatar.cc/80?img=25", headline: "Hoàn Kiếm • Đã xác minh số điện thoại", reaction: "love" },
  { id: 6, name: "linhnguyen.review", avatarSrc: "https://i.pravatar.cc/80?img=32", headline: "TP.HCM • Reviewer công nghệ", reaction: "haha" },
  { id: 7, name: "quanghuy_mobile", avatarSrc: "https://i.pravatar.cc/80?img=41", headline: "Long Biên • Người bán 120+ giao dịch", reaction: "haha" },
  { id: 8, name: "trinhpham99", avatarSrc: "https://i.pravatar.cc/80?img=52", headline: "Thanh Xuân • Theo dõi từ 2024", reaction: "wow" },
  { id: 9, name: "camera_hanoi", avatarSrc: "https://i.pravatar.cc/80?img=51", headline: "Ba Đình • Cửa hàng uy tín", reaction: "wow" },
  { id: 10, name: "otherwise_lion_4544", avatarSrc: "https://i.pravatar.cc/80?img=17", headline: "Hải Phòng • Thành viên mới", reaction: "sad" },
]

const quickEmojis = ["😀", "😂", "😍", "👍", "🔥", "❤️", "🙏", "🎉"]

const CHILD_INDENT = 24
const HOOK_WIDTH = 20
const MAX_COMMENT_IMAGES = 4

async function filesToDataUrlPreviews(
  files: FileList | null,
  existingCount: number,
): Promise<string[]> {
  if (!files?.length) return []
  const remain = Math.max(0, MAX_COMMENT_IMAGES - existingCount)
  const list = Array.from(files)
    .slice(0, remain)
    .filter((f) => f.type.startsWith("image/"))
  const out: string[] = []
  for (const file of list) {
    const url = await new Promise<string | null>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null)
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(file)
    })
    if (url) out.push(url)
  }
  return out
}

function countAllComments(items: PostComment[]): number {
  return items.reduce(
    (total, item) => total + 1 + countAllComments(item.replies ?? []),
    0
  )
}

function addReplyToTree(
  items: PostComment[],
  targetCommentId: number,
  newReply: PostComment,
): PostComment[] {
  return items.map((item) => {
    if (item.id === targetCommentId) {
      return {
        ...item,
        replies: [...(item.replies ?? []), newReply],
      }
    }
    if (!item.replies?.length) return item
    return {
      ...item,
      replies: addReplyToTree(item.replies, targetCommentId, newReply),
    }
  })
}

function CommentTreeItem({
  comment,
  reactionByCommentId,
  openReactionPickerFor,
  replyTargetId,
  replyDraft,
  onToggleReactionPicker,
  onSelectReaction,
  onOpenReply,
  onReplyDraftChange,
  onSubmitReply,
  onCancelReply,
  onOpenShare,
  replyImageUrls,
  onPickReplyImages,
  onRemoveReplyImage,
}: {
  comment: PostComment
  reactionByCommentId: Record<number, ReactionType | undefined>
  openReactionPickerFor: number | null
  replyTargetId: number | null
  replyDraft: string
  replyImageUrls: string[]
  onToggleReactionPicker: (commentId: number) => void
  onSelectReaction: (commentId: number, reaction: ReactionType) => void
  onOpenReply: (commentId: number) => void
  onReplyDraftChange: (value: string) => void
  onSubmitReply: (commentId: number) => void
  onCancelReply: () => void
  onOpenShare: (commentId: number) => void
  onPickReplyImages: () => void
  onRemoveReplyImage: (index: number) => void
}) {
  const hasReplies = (comment.replies?.length ?? 0) > 0
  const selectedReaction = reactionByCommentId[comment.id]
  const reactionLabel = selectedReaction ? reactionMeta[selectedReaction].label : "Thích"
  const reactionEmoji = selectedReaction ? reactionMeta[selectedReaction].emoji : "👍"

  return (
    <div className="relative">
      <article className="rounded-xl py-1 pr-2 transition-colors hover:bg-zinc-900/40">
        <div className="flex gap-3">
          <div className="relative w-8 shrink-0">
            {hasReplies ? (
              <span className="pointer-events-none absolute top-8 bottom-0 left-1/2 w-px -translate-x-1/2 bg-zinc-700/80" />
            ) : null}

            {hasReplies ? (
              <button
                type="button"
                aria-label="Collapse thread"
                className="absolute top-3 left-1/2 z-20 grid size-4 -translate-x-1/2 place-items-center rounded-full border border-zinc-500 bg-zinc-950 text-[11px] leading-none text-zinc-200"
              >
                −
              </button>
            ) : null}

            <Avatar className="relative z-10 mt-1 size-8 border border-zinc-700/70">
              {comment.avatarSrc ? (
                <AvatarImage src={comment.avatarSrc} alt={comment.author} />
              ) : null}
              <AvatarFallback>{comment.avatarFallback}</AvatarFallback>
            </Avatar>
          </div>

          <div className="min-w-0 flex-1 pb-2">
            <header className="mb-1.5 flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-zinc-100">{comment.author}</p>
              {comment.role ? (
                <span
                  className={[
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    comment.role === "MOD"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-sky-500/20 text-sky-300",
                  ].join(" ")}
                >
                  {comment.role}
                </span>
              ) : null}
              <span className="text-[11px] text-zinc-500">• {comment.time}</span>
            </header>

            {comment.content.trim() ? (
              <p className="mb-2.5 text-sm leading-relaxed text-zinc-200">{comment.content}</p>
            ) : null}
            {comment.imageUrls?.length ? (
              <div className="mb-2.5 flex flex-wrap gap-2">
                {comment.imageUrls.map((src, index) => (
                  <a
                    key={`${comment.id}-img-${index}`}
                    href={src}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-lg border border-zinc-700/90 bg-zinc-950"
                  >
                    <img
                      src={src}
                      alt=""
                      className="max-h-44 w-auto max-w-[min(100%,280px)] object-cover"
                    />
                  </a>
                ))}
              </div>
            ) : null}

            <footer className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
              <div className="relative">
                <button
                  className="inline-flex items-center gap-1 hover:text-zinc-200"
                  type="button"
                  onClick={() => onToggleReactionPicker(comment.id)}
                >
                  <span className="text-sm">{reactionEmoji}</span>
                  <span>{comment.votes}</span>
                  <span>{reactionLabel}</span>
                </button>
                {openReactionPickerFor === comment.id ? (
                  <div className="absolute bottom-[calc(100%+8px)] left-0 z-30 flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 p-1.5 shadow-xl">
                    {(Object.keys(reactionMeta) as ReactionType[]).map((reaction) => (
                      <button
                        key={reaction}
                        type="button"
                        title={reactionMeta[reaction].label}
                        onClick={() => onSelectReaction(comment.id, reaction)}
                        className="grid size-8 place-items-center rounded-full text-lg transition hover:bg-zinc-800"
                      >
                        {reactionMeta[reaction].emoji}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <button
                className="inline-flex items-center gap-1 hover:text-zinc-200"
                type="button"
                onClick={() => onOpenReply(comment.id)}
              >
                <MessageCircle className="size-4" />
                Bình luận
              </button>
              <button
                className="inline-flex items-center gap-1 hover:text-zinc-200"
                type="button"
                onClick={() => onOpenShare(comment.id)}
              >
                <Share2 className="size-4" />
                Share
              </button>
              {hasReplies ? (
                <span className="rounded-full bg-zinc-800/90 px-2 py-0.5 text-[11px] text-zinc-300">
                  {comment.replies?.length} phản hồi
                </span>
              ) : null}
            </footer>

            {replyTargetId === comment.id ? (
              <div className="">
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Input
                    value={replyDraft}
                    onChange={(event) => onReplyDraftChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault()
                        onSubmitReply(comment.id)
                      }
                    }}
                    placeholder={`Trả lời ${comment.author}...`}
                    className="h-9 min-w-[160px] flex-1 border-zinc-700 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500"
                  />
                  <button
                    type="button"
                    title="Đính kèm ảnh"
                    onClick={onPickReplyImages}
                    disabled={replyImageUrls.length >= MAX_COMMENT_IMAGES}
                    className="grid size-9 shrink-0 place-items-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ImageIcon className="size-4" />
                  </button>
                  <Button
                    type="button"
                    onClick={() => onSubmitReply(comment.id)}
                    className="h-9 bg-zinc-100 px-3 text-zinc-900 hover:bg-zinc-300"
                  >
                    Gửi
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onCancelReply}
                    className="h-9 border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                  >
                    Hủy
                  </Button>
                </div>
                {replyImageUrls.length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {replyImageUrls.map((src, index) => (
                      <div
                        key={`reply-prev-${index}`}
                        className="relative inline-block overflow-hidden rounded-lg border border-zinc-700"
                      >
                        <img
                          src={src}
                          alt=""
                          className="h-16 w-16 object-cover"
                        />
                        <button
                          type="button"
                          title="Xóa ảnh"
                          onClick={() => onRemoveReplyImage(index)}
                          className="absolute top-0.5 right-0.5 grid size-5 place-items-center rounded-full bg-zinc-950/90 text-zinc-200 hover:bg-zinc-800"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </article>

      {hasReplies ? (
        <div className="relative ml-4 space-y-0.5 pl-6">
          <span className="pointer-events-none absolute top-0 bottom-0 left-0 w-px bg-zinc-700/80" />
          {comment.replies?.map((reply) => (
            <div key={reply.id} className="relative">
              <span
                className="pointer-events-none absolute top-0 left-0 h-6 rounded-bl-[8px] border-zinc-700 border-b border-l"
                style={{ width: HOOK_WIDTH }}
              />
              <div style={{ paddingLeft: CHILD_INDENT }}>
                <CommentTreeItem
                  comment={reply}
                  reactionByCommentId={reactionByCommentId}
                  openReactionPickerFor={openReactionPickerFor}
                  replyTargetId={replyTargetId}
                  replyDraft={replyDraft}
                  replyImageUrls={replyImageUrls}
                  onToggleReactionPicker={onToggleReactionPicker}
                  onSelectReaction={onSelectReaction}
                  onOpenReply={onOpenReply}
                  onReplyDraftChange={onReplyDraftChange}
                  onSubmitReply={onSubmitReply}
                  onCancelReply={onCancelReply}
                  onOpenShare={onOpenShare}
                  onPickReplyImages={onPickReplyImages}
                  onRemoveReplyImage={onRemoveReplyImage}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function PostComments({
  comments,
  focusCommentInput = false,
}: PostCommentsProps) {
  const [commentItems, setCommentItems] = useState<PostComment[]>(comments)
  const [activeTab, setActiveTab] = useState<DetailTab>("reactions")
  const [selectedReaction, setSelectedReaction] = useState<ReactionType>("like")
  const [commentInput, setCommentInput] = useState("")
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [openReactionPickerFor, setOpenReactionPickerFor] = useState<number | null>(null)
  const [reactionByCommentId, setReactionByCommentId] = useState<Record<number, ReactionType | undefined>>({})
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null)
  const [replyDraft, setReplyDraft] = useState("")
  const [mainCommentImageUrls, setMainCommentImageUrls] = useState<string[]>([])
  const [replyImageUrls, setReplyImageUrls] = useState<string[]>([])
  const [postShareDialogOpen, setPostShareDialogOpen] = useState(false)
  const [shareDialogCommentId, setShareDialogCommentId] = useState<number | null>(null)
  const commentInputRef = useRef<HTMLInputElement>(null)
  const mainCommentFileInputRef = useRef<HTMLInputElement>(null)
  const replyFileInputRef = useRef<HTMLInputElement>(null)
  const totalComments = countAllComments(commentItems)

  const reactionCounts = useMemo(() => {
    return {
      all: mockReactionUsers.length,
      like: mockReactionUsers.filter((item) => item.reaction === "like").length,
      love: mockReactionUsers.filter((item) => item.reaction === "love").length,
      haha: mockReactionUsers.filter((item) => item.reaction === "haha").length,
      wow: mockReactionUsers.filter((item) => item.reaction === "wow").length,
      sad: mockReactionUsers.filter((item) => item.reaction === "sad").length,
    }
  }, [])

  const filteredReactionUsers = useMemo(() => {
    return mockReactionUsers.filter((item) => item.reaction === selectedReaction)
  }, [selectedReaction])

  useEffect(() => {
    if (!focusCommentInput) return
    setActiveTab("comments")
    const timer = window.setTimeout(() => {
      commentInputRef.current?.focus()
    }, 120)
    return () => window.clearTimeout(timer)
  }, [focusCommentInput])

  const handleSubmitComment = () => {
    const content = commentInput.trim()
    if (!content) return

    const newComment: PostComment = {
      id: Date.now(),
      author: "Bạn",
      time: "vừa xong",
      content,
      votes: 0,
      avatarFallback: "B",
    }
    setCommentItems((prev) => [newComment, ...prev])
    setCommentInput("")
    setShowEmojiPicker(false)
    commentInputRef.current?.focus()
  }

  const handleToggleReactionPicker = (commentId: number) => {
    setOpenReactionPickerFor((prev) => (prev === commentId ? null : commentId))
  }

  const handleSelectReaction = (commentId: number, reaction: ReactionType) => {
    setReactionByCommentId((prev) => ({ ...prev, [commentId]: reaction }))
    setOpenReactionPickerFor(null)
  }

  const handleSubmitReply = (targetCommentId: number) => {
    const content = replyDraft.trim()
    if (!content && replyImageUrls.length === 0) return
    const newReply: PostComment = {
      id: Date.now(),
      author: "Bạn",
      time: "vừa xong",
      content: content || "",
      votes: 0,
      avatarFallback: "B",
      ...(replyImageUrls.length ? { imageUrls: [...replyImageUrls] } : {}),
    }
    setCommentItems((prev) => addReplyToTree(prev, targetCommentId, newReply))
    setReplyDraft("")
    setReplyImageUrls([])
    setReplyTargetId(null)
  }

  const handleCopyShareLink = async () => {
    const shareLink =
      shareDialogCommentId === null
        ? `${window.location.origin}${window.location.pathname}`
        : `${window.location.origin}/post/share?commentId=${shareDialogCommentId}`
    try {
      await navigator.clipboard.writeText(shareLink)
    } catch {
      // Ignore clipboard errors in mock UI
    }
    setPostShareDialogOpen(false)
    if (shareDialogCommentId !== null) {
      setShareDialogCommentId(null)
    }
  }

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <div id="comments" className="mb-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          className={[
            "h-10 rounded-full px-4",
            activeTab === "reactions"
              ? "border-zinc-500 bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
              : "border-zinc-700 bg-zinc-950 text-zinc-200 hover:bg-zinc-800",
          ].join(" ")}
          onClick={() => setActiveTab("reactions")}
        >
          <ThumbsUp className="mr-1 size-4" />
          {reactionCounts.all}
        </Button>
        <Button
          variant="outline"
          className={[
            "h-10 rounded-full px-4",
            activeTab === "comments"
              ? "border-zinc-500 bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
              : "border-zinc-700 bg-zinc-950 text-zinc-200 hover:bg-zinc-800",
          ].join(" ")}
          onClick={() => setActiveTab("comments")}
        >
          <MessageCircle className="mr-1 size-4" />
          {totalComments}
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
          onClick={() => setPostShareDialogOpen(true)}
        >
          <Share2 className="mr-1 size-4" />
          Share
        </Button>
      </div>

      {activeTab === "comments" ? (
        <>
          <div className="mb-4">
            <input
              ref={mainCommentFileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={async (event) => {
                const added = await filesToDataUrlPreviews(
                  event.target.files,
                  mainCommentImageUrls.length,
                )
                if (added.length) {
                  setMainCommentImageUrls((prev) => [...prev, ...added].slice(0, MAX_COMMENT_IMAGES))
                }
                event.target.value = ""
              }}
            />
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  ref={commentInputRef}
                  value={commentInput}
                  onChange={(event) => setCommentInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault()
                      handleSubmitComment()
                    }
                  }}
                  placeholder="Join the conversation"
                  className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-5 pr-[88px] text-base text-zinc-200 placeholder:text-zinc-500"
                />
                <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => mainCommentFileInputRef.current?.click()}
                    disabled={mainCommentImageUrls.length >= MAX_COMMENT_IMAGES}
                    className="grid size-7 place-items-center rounded-full text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                    title="Đính kèm ảnh"
                  >
                    <ImageIcon className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker((prev) => !prev)}
                    className="grid size-7 place-items-center rounded-full text-base transition hover:bg-zinc-800"
                    title="Thêm emoji"
                  >
                    😊
                  </button>
                </div>
                {showEmojiPicker ? (
                  <div className="absolute top-[calc(100%+8px)] right-0 z-20 flex flex-wrap gap-1 rounded-xl border border-zinc-700 bg-zinc-900 p-2 shadow-xl">
                    {quickEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setCommentInput((prev) => `${prev}${emoji}`)
                          commentInputRef.current?.focus()
                        }}
                        className="grid size-8 place-items-center rounded-md text-lg transition hover:bg-zinc-800"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={handleSubmitComment}
                className="h-10 rounded-full border border-zinc-700 bg-zinc-900 px-4 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                Gửi
              </button>
            </div>
            {mainCommentImageUrls.length ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {mainCommentImageUrls.map((src, index) => (
                  <div
                    key={`main-prev-${index}`}
                    className="relative inline-block overflow-hidden rounded-lg border border-zinc-700"
                  >
                    <img src={src} alt="" className="h-20 w-20 object-cover" />
                    <button
                      type="button"
                      title="Xóa ảnh"
                      onClick={() =>
                        setMainCommentImageUrls((prev) => prev.filter((_, i) => i !== index))
                      }
                      className="absolute top-0.5 right-0.5 grid size-5 place-items-center rounded-full bg-zinc-950/90 text-zinc-200 hover:bg-zinc-800"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <input
            ref={replyFileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={async (event) => {
              const added = await filesToDataUrlPreviews(event.target.files, replyImageUrls.length)
              if (added.length) {
                setReplyImageUrls((prev) => [...prev, ...added].slice(0, MAX_COMMENT_IMAGES))
              }
              event.target.value = ""
            }}
          />

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <button className="inline-flex items-center gap-1.5 text-sm text-zinc-300" type="button">
              Sort by:
              <span className="font-medium text-zinc-100">Best</span>
              <ChevronDown className="size-4 text-zinc-400" />
            </button>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
              <Input
                placeholder="Search comments"
                className="h-10 w-[220px] rounded-full border-zinc-700 bg-zinc-950 pl-9 text-sm text-zinc-200 placeholder:text-zinc-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            {commentItems.map((comment) => (
              <CommentTreeItem
                key={comment.id}
                comment={comment}
                reactionByCommentId={reactionByCommentId}
                openReactionPickerFor={openReactionPickerFor}
                replyTargetId={replyTargetId}
                replyDraft={replyDraft}
                replyImageUrls={replyImageUrls}
                onToggleReactionPicker={handleToggleReactionPicker}
                onSelectReaction={handleSelectReaction}
                onOpenReply={(commentId) => {
                  setReplyTargetId(commentId)
                  setReplyDraft("")
                  setReplyImageUrls([])
                }}
                onReplyDraftChange={setReplyDraft}
                onSubmitReply={handleSubmitReply}
                onCancelReply={() => {
                  setReplyTargetId(null)
                  setReplyDraft("")
                  setReplyImageUrls([])
                }}
                onOpenShare={(commentId) => setShareDialogCommentId(commentId)}
                onPickReplyImages={() => replyFileInputRef.current?.click()}
                onRemoveReplyImage={(index) =>
                  setReplyImageUrls((prev) => prev.filter((_, i) => i !== index))
                }
              />
            ))}
          </div>
        </>
      ) : (
        <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-100">Danh sách người thả cảm xúc bài viết</h3>
            <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300">
              Tổng lượt cảm xúc: {reactionCounts.all}
            </span>
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              Tất cả ({reactionCounts.all})
            </button>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {(Object.keys(reactionMeta) as ReactionType[]).map((reaction) => (
              <button
                key={reaction}
                type="button"
                onClick={() => setSelectedReaction(reaction)}
                className={[
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                  selectedReaction === reaction
                    ? "border-zinc-100 bg-zinc-100 text-zinc-900"
                    : "border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800",
                ].join(" ")}
              >
                <span>{reactionMeta[reaction].emoji}</span>
                <span>{reactionMeta[reaction].label}</span>
                <span className="text-[11px] opacity-80">({reactionCounts[reaction]})</span>
              </button>
            ))}
          </div>

          <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
            {filteredReactionUsers.map((user) => (
              <article
                key={user.id}
                className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5"
              >
                <Avatar className="size-10 border border-zinc-700/80">
                  <AvatarImage src={user.avatarSrc} alt={user.name} />
                  <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-100">{user.name}</p>
                  <p className="truncate text-xs text-zinc-500">{user.headline}</p>
                </div>
                <span className="rounded-full bg-zinc-800 px-2 py-1 text-xs text-zinc-200">
                  {reactionMeta[user.reaction].emoji} {reactionMeta[user.reaction].label}
                </span>
              </article>
            ))}
          </div>
        </div>
      )}

      <Dialog
        open={postShareDialogOpen}
        onOpenChange={setPostShareDialogOpen}
      >
        <DialogContent className="border border-zinc-700 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogTitle className="text-zinc-50">Xác nhận chia sẻ bài viết</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Bạn có muốn chia sẻ bài viết này với người khác không?
          </DialogDescription>
          <div className="rounded-xl border border-zinc-700 bg-zinc-950/70 p-3">
            <p className="mb-2 text-xs font-medium text-zinc-500">Liên kết bài viết</p>
            <p className="truncate text-sm text-zinc-200">{`${window.location.origin}${window.location.pathname}`}</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
              onClick={() => setPostShareDialogOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300"
              onClick={handleCopyShareLink}
            >
              <Copy className="mr-1 size-4" />
              Xác nhận chia sẻ
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={shareDialogCommentId !== null}
        onOpenChange={(open) => {
          if (!open) setShareDialogCommentId(null)
        }}
      >
        <DialogContent className="border border-zinc-700 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogTitle className="text-zinc-50">Chia sẻ bình luận</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Sao chép link hoặc chia sẻ nhanh bình luận này tới người khác.
          </DialogDescription>
          <div className="rounded-xl border border-zinc-700 bg-zinc-950/70 p-3">
            <p className="mb-2 text-xs font-medium text-zinc-500">Liên kết chia sẻ</p>
            <p className="truncate text-sm text-zinc-200">
              {shareDialogCommentId !== null
                ? `${window.location.origin}/post/share?commentId=${shareDialogCommentId}`
                : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={handleCopyShareLink}
              className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300"
            >
              <Copy className="mr-1 size-4" />
              Sao chép link
            </Button>
            <Button
              type="button"
              variant="outline"
              className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
            >
              <Link2 className="mr-1 size-4" />
              Chia sẻ nhanh
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
