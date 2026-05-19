import {
  ChevronDown,
  Copy,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  Search,
  Share2,
  ShieldCheck,
  ThumbsUp,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { PostComment } from "@/components/client/post/types";
import type {
  PostReactionReportResponse,
  ReactionUserInfo,
  ReactionType as ApiReactionType,
} from "@/api/reaction/reactionAPI";

type PostCommentsProps = {
  comments: PostComment[];
  focusCommentInput?: boolean;
  reactionReport?: PostReactionReportResponse | null;
  userReaction?: ApiReactionType | null;
};

const apiToLocalReaction: Record<ApiReactionType, ReactionType> = {
  LIKE: "like",
  LOVE: "love",
  HAHA: "haha",
  WOW: "wow",
  SAD: "sad",
  ANGRY: "angry",
};

type DetailTab = "reactions" | "comments";
type ReactionType = "like" | "love" | "haha" | "wow" | "sad" | "angry";

type ReactionUser = {
  id: number;
  name: string;
  avatarSrc: string;
  headline: string;
  reaction: ReactionType;
};

const reactionMeta: Record<ReactionType, { emoji: string; label: string }> = {
  like: { emoji: "👍", label: "Thích" },
  love: { emoji: "❤️", label: "Yêu thích" },
  haha: { emoji: "😂", label: "Haha" },
  wow: { emoji: "😮", label: "Wow" },
  sad: { emoji: "😢", label: "Buồn" },
  angry: { emoji: "😡", label: "Giận" },
};

const mockReactionUsers: ReactionUser[] = [
  {
    id: 1,
    name: "phamthao_tech",
    avatarSrc: "https://i.pravatar.cc/80?img=47",
    headline: "Cầu Giấy, Hà Nội • 4.9★ uy tín",
    reaction: "like",
  },
  {
    id: 2,
    name: "dealhunter_88",
    avatarSrc: "https://i.pravatar.cc/80?img=12",
    headline: "Đống Đa, Hà Nội • Chuyên săn deal",
    reaction: "like",
  },
  {
    id: 3,
    name: "hy_nohks",
    avatarSrc: "https://i.pravatar.cc/80?img=30",
    headline: "Nam Từ Liêm • Thành viên từ 2023",
    reaction: "like",
  },
  {
    id: 4,
    name: "contractnational2680",
    avatarSrc: "https://i.pravatar.cc/80?img=5",
    headline: "Hai Bà Trưng • Mua bán minh bạch",
    reaction: "love",
  },
  {
    id: 5,
    name: "ngocanh.store",
    avatarSrc: "https://i.pravatar.cc/80?img=25",
    headline: "Hoàn Kiếm • Đã xác minh số điện thoại",
    reaction: "love",
  },
  {
    id: 6,
    name: "linhnguyen.review",
    avatarSrc: "https://i.pravatar.cc/80?img=32",
    headline: "TP.HCM • Reviewer công nghệ",
    reaction: "haha",
  },
  {
    id: 7,
    name: "quanghuy_mobile",
    avatarSrc: "https://i.pravatar.cc/80?img=41",
    headline: "Long Biên • Người bán 120+ giao dịch",
    reaction: "haha",
  },
  {
    id: 8,
    name: "trinhpham99",
    avatarSrc: "https://i.pravatar.cc/80?img=52",
    headline: "Thanh Xuân • Theo dõi từ 2024",
    reaction: "wow",
  },
  {
    id: 9,
    name: "camera_hanoi",
    avatarSrc: "https://i.pravatar.cc/80?img=51",
    headline: "Ba Đình • Cửa hàng uy tín",
    reaction: "wow",
  },
  {
    id: 10,
    name: "otherwise_lion_4544",
    avatarSrc: "https://i.pravatar.cc/80?img=17",
    headline: "Hải Phòng • Thành viên mới",
    reaction: "sad",
  },
];

const quickEmojis = ["😀", "😂", "😍", "👍", "🔥", "❤️", "🙏", "🎉"];

const CHILD_INDENT = 24;
const HOOK_WIDTH = 20;
const MAX_COMMENT_IMAGES = 4;

async function filesToDataUrlPreviews(
  files: FileList | null,
  existingCount: number,
): Promise<string[]> {
  if (!files?.length) return [];
  const remain = Math.max(0, MAX_COMMENT_IMAGES - existingCount);
  const list = Array.from(files)
    .slice(0, remain)
    .filter((f) => f.type.startsWith("image/"));
  const out: string[] = [];
  for (const file of list) {
    const url = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
    if (url) out.push(url);
  }
  return out;
}

function countAllComments(items: PostComment[]): number {
  return items.reduce(
    (total, item) => total + 1 + countAllComments(item.replies ?? []),
    0,
  );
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
      };
    }
    if (!item.replies?.length) return item;
    return {
      ...item,
      replies: addReplyToTree(item.replies, targetCommentId, newReply),
    };
  });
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
  comment: PostComment;
  reactionByCommentId: Record<number, ReactionType | undefined>;
  openReactionPickerFor: number | null;
  replyTargetId: number | null;
  replyDraft: string;
  replyImageUrls: string[];
  onToggleReactionPicker: (commentId: number) => void;
  onSelectReaction: (commentId: number, reaction: ReactionType) => void;
  onOpenReply: (commentId: number) => void;
  onReplyDraftChange: (value: string) => void;
  onSubmitReply: (commentId: number) => void;
  onCancelReply: () => void;
  onOpenShare: (commentId: number) => void;
  onPickReplyImages: () => void;
  onRemoveReplyImage: (index: number) => void;
}) {
  const hasReplies = (comment.replies?.length ?? 0) > 0;
  const selectedReaction = reactionByCommentId[comment.id];
  const reactionLabel = selectedReaction
    ? reactionMeta[selectedReaction].label
    : "Thích";
  const reactionEmoji = selectedReaction
    ? reactionMeta[selectedReaction].emoji
    : "👍";

  return (
    <div className="relative">
      <article className="rounded-xl py-1 pr-2 transition-colors hover:bg-zinc-900/40">
        <div className="flex gap-3">
          {/* Avatar */}
          <div className="w-8 shrink-0">
            <Avatar className="mt-1 size-8 border border-zinc-700/70">
              {comment.avatarSrc ? (
                <AvatarImage src={comment.avatarSrc} alt={comment.author} />
              ) : null}
              <AvatarFallback>{comment.avatarFallback}</AvatarFallback>
            </Avatar>
          </div>

          {/* Nội dung comment */}
          <div className="min-w-0 flex-1 pb-2">
            <header className="mb-1.5 flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-zinc-100">
                {comment.author}
              </p>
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
              <span className="text-[11px] text-zinc-500">
                • {comment.time}
              </span>
            </header>

            {comment.content.trim() && (
              <p className="mb-2.5 text-sm leading-relaxed text-zinc-200">
                {comment.content}
              </p>
            )}

            {comment.imageUrls?.length && (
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
            )}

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
                {openReactionPickerFor === comment.id && (
                  <div className="absolute bottom-[calc(100%+8px)] left-0 z-30 flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 p-1.5 shadow-xl">
                    {(Object.keys(reactionMeta) as ReactionType[]).map(
                      (reaction) => (
                        <button
                          key={reaction}
                          type="button"
                          title={reactionMeta[reaction].label}
                          onClick={() => onSelectReaction(comment.id, reaction)}
                          className="grid size-8 place-items-center rounded-full text-lg transition hover:bg-zinc-800"
                        >
                          {reactionMeta[reaction].emoji}
                        </button>
                      ),
                    )}
                  </div>
                )}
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
              {hasReplies && (
                <span className="rounded-full bg-zinc-800/90 px-2 py-0.5 text-[11px] text-zinc-300">
                  {comment.replies?.length} phản hồi
                </span>
              )}
            </footer>

            {/* Form trả lời */}
            {replyTargetId === comment.id && (
              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={replyDraft}
                    onChange={(event) => onReplyDraftChange(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        onSubmitReply(comment.id);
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
                {replyImageUrls.length > 0 && (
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
                )}
              </div>
            )}
          </div>
        </div>
      </article>

      {/* Replies - đơn giản chỉ thụt lề, không đường kẻ */}
      {hasReplies && (
        <div className="ml-8 mt-1 space-y-1">
          {comment.replies?.map((reply) => (
            <CommentTreeItem
              key={reply.id}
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
          ))}
        </div>
      )}
    </div>
  );
}

export function PostComments({
  comments,
  focusCommentInput = false,
  reactionReport,
  userReaction,
}: PostCommentsProps) {
  const [commentItems, setCommentItems] = useState<PostComment[]>(comments);
  const [activeTab, setActiveTab] = useState<DetailTab>("comments");
  const [selectedReaction, setSelectedReaction] =
    useState<ReactionType>("like");
  const [commentInput, setCommentInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [openReactionPickerFor, setOpenReactionPickerFor] = useState<
    number | null
  >(null);
  const [reactionByCommentId, setReactionByCommentId] = useState<
    Record<number, ReactionType | undefined>
  >({});
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [mainCommentImageUrls, setMainCommentImageUrls] = useState<string[]>(
    [],
  );
  const [replyImageUrls, setReplyImageUrls] = useState<string[]>([]);
  const [postShareDialogOpen, setPostShareDialogOpen] = useState(false);
  const [shareDialogCommentId, setShareDialogCommentId] = useState<
    number | null
  >(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const mainCommentFileInputRef = useRef<HTMLInputElement>(null);
  const replyFileInputRef = useRef<HTMLInputElement>(null);
  const totalComments = countAllComments(commentItems);

  const reactionCounts = useMemo(() => {
    const report = reactionReport;
    if (!report) {
      return {
        all: mockReactionUsers.length,
        like: mockReactionUsers.filter((item) => item.reaction === "like").length,
        love: mockReactionUsers.filter((item) => item.reaction === "love").length,
        haha: mockReactionUsers.filter((item) => item.reaction === "haha").length,
        wow: mockReactionUsers.filter((item) => item.reaction === "wow").length,
        sad: mockReactionUsers.filter((item) => item.reaction === "sad").length,
      };
    }
    return {
      all: report.totalReactions,
      like: report.reactionCounts.LIKE,
      love: report.reactionCounts.LOVE,
      haha: report.reactionCounts.HAHA,
      wow: report.reactionCounts.WOW,
      sad: report.reactionCounts.SAD,
      angry: report.reactionCounts.ANGRY,
    };
  }, [reactionReport]);

  const filteredReactionUsers = useMemo(() => {
    const report = reactionReport;
    if (!report) {
      return mockReactionUsers.filter((item) => item.reaction === selectedReaction);
    }

    const apiToLocal: Record<string, ReactionType> = {
      LIKE: "like",
      LOVE: "love",
      HAHA: "haha",
      WOW: "wow",
      SAD: "sad",
      ANGRY: "angry",
    };
    const localReaction = apiToLocal[selectedReaction.toUpperCase()];

    const usersKey = `${localReaction}Users` as keyof PostReactionReportResponse;
    const users = (report[usersKey] ?? []) as ReactionUserInfo[];

    return users.map((user) => ({
      id: user.userId,
      name: user.fullName,
      avatarSrc: user.avatarUrl ?? "",
      headline: [user.ward, user.province].filter(Boolean).join(" • ") || "Thành viên",
      reaction: localReaction,
    }));
  }, [selectedReaction, reactionReport]);

  const topReactionEmoji = useMemo(() => {
    const report = reactionReport;
    if (!report?.reactionCounts) return null;
    const entries = Object.entries(report.reactionCounts) as [ApiReactionType, number][];
    const top = entries.reduce(
      (max, [type, count]) => (count > max.count ? { type, count } : max),
      { type: "LIKE" as ApiReactionType, count: 0 },
    );
    if (top.count === 0) return null;
    const localReaction = apiToLocalReaction[top.type];
    return reactionMeta[localReaction]?.emoji ?? null;
  }, [reactionReport]);

  useEffect(() => {
    if (!focusCommentInput) return;
    setActiveTab("comments");
    const timer = window.setTimeout(() => {
      commentInputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusCommentInput]);

  const handleSubmitComment = () => {
    const content = commentInput.trim();
    if (!content) return;

    const newComment: PostComment = {
      id: Date.now(),
      author: "Bạn",
      time: "vừa xong",
      content,
      votes: 0,
      avatarFallback: "B",
    };
    setCommentItems((prev) => [newComment, ...prev]);
    setCommentInput("");
    setShowEmojiPicker(false);
    commentInputRef.current?.focus();
  };

  const handleToggleReactionPicker = (commentId: number) => {
    setOpenReactionPickerFor((prev) => (prev === commentId ? null : commentId));
  };

  const handleSelectReaction = (commentId: number, reaction: ReactionType) => {
    setReactionByCommentId((prev) => ({ ...prev, [commentId]: reaction }));
    setOpenReactionPickerFor(null);
  };

  const handleSubmitReply = (targetCommentId: number) => {
    const content = replyDraft.trim();
    if (!content && replyImageUrls.length === 0) return;
    const newReply: PostComment = {
      id: Date.now(),
      author: "Bạn",
      time: "vừa xong",
      content: content || "",
      votes: 0,
      avatarFallback: "B",
      ...(replyImageUrls.length ? { imageUrls: [...replyImageUrls] } : {}),
    };
    setCommentItems((prev) => addReplyToTree(prev, targetCommentId, newReply));
    setReplyDraft("");
    setReplyImageUrls([]);
    setReplyTargetId(null);
  };

  const handleCopyShareLink = async () => {
    const shareLink =
      shareDialogCommentId === null
        ? `${window.location.origin}${window.location.pathname}`
        : `${window.location.origin}/post/share?commentId=${shareDialogCommentId}`;
    try {
      await navigator.clipboard.writeText(shareLink);
    } catch {
    }
    setPostShareDialogOpen(false);
    if (shareDialogCommentId !== null) {
      setShareDialogCommentId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">    
     {/* 3 cái nút ở trang chi tiết bài viết  */}

      <div id="comments" className="mb-4 flex flex-wrap items-center gap-2">
        {/* Reactions button */}
        <button
          type="button"
          onClick={() => setActiveTab("reactions")}
          className={[
            "group inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all duration-150",
            activeTab === "reactions"
              ? "border-orange-500/40 bg-orange-500/10 text-orange-300 shadow-sm shadow-orange-900/20"
              : "border-zinc-700/60 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-200",
          ].join(" ")}
        >
          {userReaction ? (
            <span className="text-base leading-none">
              {reactionMeta[apiToLocalReaction[userReaction]]?.emoji}
            </span>
          ) : topReactionEmoji ? (
            <span className="text-base leading-none">{topReactionEmoji}</span>
          ) : (
            <ThumbsUp
              className={[
                "size-3.5 transition-transform duration-150 group-hover:scale-110",
                activeTab === "reactions"
                  ? "text-orange-400"
                  : "text-zinc-500 group-hover:text-zinc-300",
              ].join(" ")}
            />
          )}
          <span>{reactionCounts.all}</span>
          <span
            className={[
              "hidden text-[11px] sm:inline",
              activeTab === "reactions"
                ? "text-orange-400/70"
                : "text-zinc-600",
            ].join(" ")}
          >
            Cảm xúc
          </span>
        </button>
        {/* Comments button */}
        <button
          type="button"
          onClick={() => setActiveTab("comments")}
          className={[
            "group inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all duration-150",
            activeTab === "comments"
              ? "border-blue-500/40 bg-blue-500/10 text-blue-300 shadow-sm shadow-blue-900/20"
              : "border-zinc-700/60 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-200",
          ].join(" ")}
        >
          <MessageCircle
            className={[
              "size-3.5 transition-transform duration-150 group-hover:scale-110",
              activeTab === "comments"
                ? "text-blue-400"
                : "text-zinc-500 group-hover:text-zinc-300",
            ].join(" ")}
          />
          <span>{totalComments}</span>
          <span
            className={[
              "hidden text-[11px] sm:inline",
              activeTab === "comments" ? "text-blue-400/70" : "text-zinc-600",
            ].join(" ")}
          >
            Bình luận
          </span>
        </button>

    
        {/* Share button */}
        <button
          type="button"
          onClick={() => setPostShareDialogOpen(true)}
          className="group inline-flex h-9 items-center gap-2 rounded-full border border-zinc-700/60 bg-zinc-900 px-4 text-sm font-medium text-zinc-400 transition-all duration-150 hover:border-emerald-600/40 hover:bg-emerald-500/10 hover:text-emerald-300"
        >
          <Share2 className="size-3.5 text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-emerald-400" />
          <span className="hidden sm:inline">Chia sẻ</span>
        </button>

        <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
            }}
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-zinc-700/60 bg-zinc-900 px-4 text-sm font-medium text-zinc-400 transition-all duration-150 hover:border-blue-600/40 hover:bg-blue-500/10 hover:text-blue-300"
          >
            <ShieldCheck className="size-4 text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-blue-400" />
            <span className="text-sm">Đánh giá</span>
          </button>


      </div>


      {activeTab === "comments" ? (
        <>
          <div className="mb-4">

            {/* Nhập bình luận */}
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
                );
                if (added.length) {
                  setMainCommentImageUrls((prev) =>
                    [...prev, ...added].slice(0, MAX_COMMENT_IMAGES),
                  );
                }
                event.target.value = "";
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
                      event.preventDefault();
                      handleSubmitComment();
                    }
                  }}
                  placeholder="Join the conversation"
                  className="h-8 rounded-full border-zinc-700 bg-zinc-950 px-5 pr-[88px] text-base text-zinc-200"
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
                          setCommentInput((prev) => `${prev}${emoji}`);
                          commentInputRef.current?.focus();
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
                        setMainCommentImageUrls((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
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
              const added = await filesToDataUrlPreviews(
                event.target.files,
                replyImageUrls.length,
              );
              if (added.length) {
                setReplyImageUrls((prev) =>
                  [...prev, ...added].slice(0, MAX_COMMENT_IMAGES),
                );
              }
              event.target.value = "";
            }}
          />

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <button
              className="inline-flex items-center gap-1.5 text-sm text-zinc-300"
              type="button"
            >
              Sort by:
              <span className="font-medium text-zinc-100">Best</span>
              <ChevronDown className="size-4 text-zinc-400" />
            </button>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
              <Input
                placeholder="Search comments"
                className="h-8 w-[220px] rounded-full border-zinc-700 bg-zinc-950 pl-9 text-sm text-zinc-200 placeholder:text-zinc-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            {commentItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageCircle className="mb-3 size-12 text-zinc-600" />
                <p className="text-sm font-medium text-zinc-400">
                  Chưa có bình luận nào
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Hãy là người đầu tiên bình luận.
                </p>
              </div>
            ) : (
              commentItems.map((comment) => (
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
                    setReplyTargetId(commentId);
                    setReplyDraft("");
                    setReplyImageUrls([]);
                  }}
                  onReplyDraftChange={setReplyDraft}
                  onSubmitReply={handleSubmitReply}
                  onCancelReply={() => {
                    setReplyTargetId(null);
                    setReplyDraft("");
                    setReplyImageUrls([]);
                  }}
                  onOpenShare={(commentId) => setShareDialogCommentId(commentId)}
                  onPickReplyImages={() => replyFileInputRef.current?.click()}
                  onRemoveReplyImage={(index) =>
                    setReplyImageUrls((prev) =>
                      prev.filter((_, i) => i !== index),
                    )
                  }
                />
              ))
            )}
          </div>
        </>


      ) : (
        <div className="mt-6 rounded-2xl border border-zinc-800/60 bg-gradient-to-b from-zinc-900 to-zinc-950 p-5 shadow-xl shadow-black/20">
          {/* Header */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-zinc-800">
                <span className="text-sm">❤️</span>
              </div>
              <h3 className="text-sm font-semibold text-zinc-100">
                Cảm xúc bài viết
              </h3>
            </div>
            <span className="rounded-full border border-zinc-700/60 bg-zinc-800/80 px-3 py-1 text-xs font-medium text-zinc-300">
              {reactionCounts.all} lượt
            </span>
          </div>

          {/* Filter tabs */}
          <div className="mb-4 flex flex-wrap justify-between gap-1.5">
            {(Object.keys(reactionMeta) as ReactionType[]).map((reaction) => (
              <button
                key={reaction}
                type="button"
                onClick={() => setSelectedReaction(reaction)}
                className={[
                  "inline-flex justify-between items-center gap-1 rounded-full border px-2 py-1.5 text-xs font-medium shadow-sm transition-all duration-150",
                  selectedReaction === reaction
                    ? "border-orange-500/60 bg-orange-500/15 text-orange-300 shadow-orange-900/20"
                    : "border-zinc-700/60 bg-zinc-800/60 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-200",
                ].join(" ")}
              >
                <span className="text-sm leading-none">
                  {reactionMeta[reaction].emoji}
                </span>
                <span>{reactionMeta[reaction].label}</span>
                <span
                  className={[
                    "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                    selectedReaction === reaction
                      ? "bg-orange-500/20 text-orange-300"
                      : "bg-zinc-700/60 text-zinc-500",
                  ].join(" ")}
                >
                  {reactionCounts[reaction as keyof typeof reactionCounts] ?? 0}
                </span>
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="mb-3 h-px bg-gradient-to-r from-transparent via-zinc-700/50 to-transparent" />

          {/* User list */}
          <div className="max-h-[360px] space-y-1.5 overflow-y-auto pr-0.5 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-700 [&::-webkit-scrollbar-track]:bg-transparent">
            {filteredReactionUsers.map((user, index) => (
              <article
                key={user.id}
                className="group flex items-center gap-3 rounded-xl border border-zinc-800/60 bg-zinc-900/40 px-3.5 py-2.5 transition-all duration-150 hover:border-zinc-700/60 hover:bg-zinc-800/60"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <Avatar className="size-9 ring-1 ring-zinc-700/60 ring-offset-1 ring-offset-zinc-950 transition group-hover:ring-zinc-600">
                    <AvatarImage src={user.avatarSrc} alt={user.name} />
                    <AvatarFallback className="bg-zinc-800 text-xs font-semibold text-zinc-300">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {/* Reaction emoji badge */}
                  <span className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-[10px] leading-none">
                    {reactionMeta[user.reaction].emoji}
                  </span>
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-100 group-hover:text-white">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500 group-hover:text-zinc-400">
                    {user.headline}
                  </p>
                </div>

                {/* Reaction label */}
                <span
                  className={[
                    "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                    user.reaction === "love"
                      ? "border-pink-800/50 bg-pink-950/50 text-pink-300"
                      : user.reaction === "haha"
                        ? "border-yellow-800/50 bg-yellow-950/50 text-yellow-300"
                        : user.reaction === "wow"
                          ? "border-blue-800/50 bg-blue-950/50 text-blue-300"
                          : user.reaction === "sad"
                            ? "border-indigo-800/50 bg-indigo-950/50 text-indigo-300"
                            : user.reaction === "angry"
                              ? "border-red-800/50 bg-red-950/50 text-red-300"
                              : "border-zinc-700/50 bg-zinc-800/50 text-zinc-300",
                  ].join(" ")}
                >
                  {reactionMeta[user.reaction].label}
                </span>
              </article>
            ))}

            {filteredReactionUsers.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <span className="text-3xl opacity-30">😶</span>
                <p className="text-sm text-zinc-500">
                  Chưa có ai thả cảm xúc này
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog open={postShareDialogOpen} onOpenChange={setPostShareDialogOpen}>
        <DialogContent className="border border-zinc-700 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogTitle className="text-zinc-50">
            Xác nhận chia sẻ bài viết
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Bạn có muốn chia sẻ bài viết này với người khác không?
          </DialogDescription>
          <div className="rounded-xl border border-zinc-700 bg-zinc-950/70 p-3">
            <p className="mb-2 text-xs font-medium text-zinc-500">
              Liên kết bài viết
            </p>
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
          if (!open) setShareDialogCommentId(null);
        }}
      >
        <DialogContent className="border border-zinc-700 bg-zinc-900 text-zinc-100 sm:max-w-md">
          <DialogTitle className="text-zinc-50">Chia sẻ bình luận</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Sao chép link hoặc chia sẻ nhanh bình luận này tới người khác.
          </DialogDescription>
          <div className="rounded-xl border border-zinc-700 bg-zinc-950/70 p-3">
            <p className="mb-2 text-xs font-medium text-zinc-500">
              Liên kết chia sẻ
            </p>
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
  );
}
