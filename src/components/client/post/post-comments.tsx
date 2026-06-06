import {
  ChevronDown,
  Copy,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Pin,
  Search,
  Share2,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { PostComment } from "@/components/client/post/types";
import type {
  PostReactionReportResponse,
  ReactionType as ApiReactionType,
} from "@/api/reaction/reactionAPI";
import type { CommentResponse } from "@/api/comment/commentAPI";
import commentAPI, { isSuccess, extractData } from "@/api/comment/commentAPI";
import mediaAPI from "@/api/media/mediaAPI";
import { toast } from "sonner";
import { useAppSelector } from "@/store/index";

type PostCommentsProps = {
  postId: number;
  focusCommentInput?: boolean;
  reactionReport?: PostReactionReportResponse | null;
  userReaction?: ApiReactionType | null;
  onCommentCountChange?: (count: number) => void;
};

type DetailTab = "reactions" | "comments";
type LocalReactionType = "like" | "love" | "haha" | "wow" | "sad" | "angry";

const apiToLocalReaction: Record<ApiReactionType, LocalReactionType> = {
  LIKE: "like",
  LOVE: "love",
  HAHA: "haha",
  WOW: "wow",
  SAD: "sad",
  ANGRY: "angry",
};

const localToApiReaction: Record<LocalReactionType, ApiReactionType> = {
  like: "LIKE",
  love: "LOVE",
  haha: "HAHA",
  wow: "WOW",
  sad: "SAD",
  angry: "ANGRY",
};

type ReactionUser = {
  id: number;
  name: string;
  avatarSrc: string;
  headline: string;
  reaction: LocalReactionType;
};

const reactionMeta: Record<
  LocalReactionType,
  { emoji: string; label: string }
> = {
  like: { emoji: "👍", label: "Cảm xúc" },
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


const MAX_COMMENT_IMAGES = 4;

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

function getAvatarFallback(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function apiCommentToPostComment(api: CommentResponse): PostComment {
  return {
    id: api.commentId ?? Date.now() + Math.random(),
    author: api.userNameComment,
    time: formatTimeAgo(api.createdAt),
    content: api.content,
    votes: api.countReactionComent,
    avatarFallback: getAvatarFallback(api.userNameComment),
    avatarSrc: api.userAvatarUrl || undefined,
    imageUrls: api.mediaInfoList?.map((m) => m.publicUrl) ?? [],
    replies:
      api.commentChildrenResponse?.map((child) =>
        apiCommentToPostComment(child),
      ) ?? [],
    commentId: api.commentId,
    userReactionComment: api.userReactionComment,
    mediaInfoList: api.mediaInfoList ?? [],
    createdAt: api.createdAt,
    updatedAt: api.updatedAt,
  };
}

async function generateVideoThumbnail(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    const url = URL.createObjectURL(file);
    video.src = url;

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1, video.duration / 2);
    };

    video.onseeked = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      } else {
        resolve(url);
      }
      URL.revokeObjectURL(url);
      video.remove();
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load video for thumbnail"));
    };
  });
}

async function filesToDataUrlPreviews(
  files: FileList | null,
  existingCount: number,
): Promise<{ url: string; isVideo: boolean }[]> {
  if (!files?.length) return [];
  const remain = Math.max(0, MAX_COMMENT_IMAGES - existingCount);
  const list = Array.from(files)
    .slice(0, remain)
    .filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));

  const out: { url: string; isVideo: boolean }[] = [];
  for (const file of list) {
    if (file.type.startsWith("video/")) {
      try {
        const thumbnail = await generateVideoThumbnail(file);
        out.push({ url: thumbnail, isVideo: true });
      } catch {
        out.push({ url: URL.createObjectURL(file), isVideo: true });
      }
    } else {
      const url = await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(typeof reader.result === "string" ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
      if (url) out.push({ url, isVideo: false });
    }
  }
  return out;
}

function countAllComments(items: PostComment[]): number {
  return items.reduce(
    (total, item) => total + 1 + countAllComments(item.replies ?? []),
    0,
  );
}

async function uploadCommentMedia(
  files: File[],
  commentId: number,
): Promise<
  {
    objectKey: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    publicUrl: string;
  }[]
> {
  const results: {
    objectKey: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    publicUrl: string;
  }[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const presignedRes = await mediaAPI.getCommentPresignedUrl(
      file.name,
      file.type,
      commentId,
    );
    const presignedData = presignedRes.data?.[0];
    if (!presignedData)
      throw new Error(`Không lấy được presigned URL cho ${file.name}`);
    await mediaAPI.uploadToPresignedUrl(
      presignedData.presignedUrl,
      file,
      file.type,
    );
    results.push({
      objectKey: presignedData.objectKey,
      fileName: file.name,
      mimeType: file.type,
      fileSize: file.size,
      publicUrl: presignedData.publicUrl,
    });
  }
  return results;
}

function addReplyToTree(
  items: PostComment[],
  targetCommentId: number,
  newReply: PostComment,
): PostComment[] {
  return items.map((item) => {
    if (item.id === targetCommentId) {
      return { ...item, replies: [...(item.replies ?? []), newReply] };
    }
    if (!item.replies?.length) return item;
    return {
      ...item,
      replies: addReplyToTree(item.replies, targetCommentId, newReply),
    };
  });
}

function updateCommentMediaInTree(
  items: PostComment[],
  targetCommentId: number,
  newImageUrls: string[],
): PostComment[] {
  return items.map((item) => {
    if (item.id === targetCommentId) {
      return { ...item, imageUrls: newImageUrls };
    }
    if (!item.replies?.length) return item;
    return {
      ...item,
      replies: updateCommentMediaInTree(
        item.replies,
        targetCommentId,
        newImageUrls,
      ),
    };
  });
}

function removeCommentFromTree(
  items: PostComment[],
  commentId: number,
): PostComment[] {
  return items
    .filter((item) => item.id !== commentId)
    .map((item) => ({
      ...item,
      replies: item.replies
        ? removeCommentFromTree(item.replies, commentId)
        : item.replies,
    }));
}

function CommentMenuDropdown({
  commentId,
  onDelete,
}: {
  commentId: number;
  onDelete: (id: number) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="absolute right-0 top-1 grid size-7 place-items-center rounded-full text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        align="end"
      >
        <DropdownMenuItem className="cursor-pointer gap-2 hover:bg-zinc-100 focus:bg-zinc-100 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800">
          <Pencil className="size-4" /> Chỉnh sửa
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer gap-2 hover:bg-zinc-100 focus:bg-zinc-100 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800">
          <Pin className="size-4" /> Ghim bình luận
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer gap-2 text-red-500 hover:bg-zinc-100 focus:bg-zinc-100 dark:text-red-400 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800"
          onClick={() => onDelete(commentId)}
        >
          <Trash2 className="size-4" /> Xóa bình luận
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CommentTreeItem({
  comment,
  reactionByCommentId,
  openReactionPickerFor,
  replyTargetId,
  replyDraft,
  currentUserId,
  onToggleReactionPicker,
  onSelectReaction,
  onRemoveReaction,
  onOpenReply,
  onReplyDraftChange,
  onSubmitReply,
  onCancelReply,
  onOpenShare,
  onDeleteComment,
  replyImageUrls,
  replyImageFiles,
  onPickReplyImages,
  onRemoveReplyImage,
  onRemoveReplyImageFiles,
  isSubmitting,
}: {
  comment: PostComment;
  reactionByCommentId: Record<number, LocalReactionType | undefined>;
  openReactionPickerFor: number | null;
  replyTargetId: number | null;
  replyDraft: string;
  currentUserId?: number;
  onToggleReactionPicker: (commentId: number) => void;
  onSelectReaction: (commentId: number, reaction: LocalReactionType) => void;
  onRemoveReaction: (commentId: number) => void;
  onOpenReply: (commentId: number) => void;
  onReplyDraftChange: (value: string) => void;
  onSubmitReply: (commentId: number) => void;
  onCancelReply: () => void;
  onOpenShare: (commentId: number) => void;
  onDeleteComment: (commentId: number) => void;
  replyImageUrls: { url: string; isVideo: boolean }[];
  replyImageFiles: File[];
  onPickReplyImages: () => void;
  onRemoveReplyImage: (index: number) => void;
  onRemoveReplyImageFiles: (index: number) => void;
  isSubmitting: boolean;
}) {
  const hasReplies = (comment.replies?.length ?? 0) > 0;
  const selectedReaction = reactionByCommentId[comment.id];
  
const pickerCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
const clearPickerTimer = () => {
  if (pickerCloseTimer.current) {
    clearTimeout(pickerCloseTimer.current);
    pickerCloseTimer.current = null;
  }
};

const [localVotes, setLocalVotes] = useState(comment.votes);

useEffect(() => {
  setLocalVotes(comment.votes);
}, [comment.votes]);


  return (
    <div className="relative">
      <article
        className={`rounded-xl py-1 pr-2 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/40 `}
      >
        <div className="flex gap-3">
          {/* Avatar */}
          <div className="w-8 shrink-0">
            <Avatar className="mt-1 size-8 border border-zinc-200 dark:border-zinc-700/70">
              {comment.avatarSrc ? (
                <AvatarImage src={comment.avatarSrc} alt={comment.author} />
              ) : null}
              <AvatarFallback>{comment.avatarFallback}</AvatarFallback>
            </Avatar>
          </div>

          {/* Nội dung comment */}
          <div className="min-w-0 flex-1 pb-2">
            <header className="mb-1.5 flex flex-wrap items-center gap-2 pr-6">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {comment.author}
              </p>
              {comment.role ? (
                <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {comment.role}
                </span>
              ) : null}
              <span className="text-[11px] text-zinc-500 dark:text-zinc-500">
                • {comment.time}
              </span>
            </header>

            {comment.content.trim() && (
              <p className="mb-2.5 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                {comment.content}
              </p>
            )}

            {comment.imageUrls?.length ? (
              <div className="mb-2.5 flex flex-wrap gap-2">
                {comment.imageUrls.map((src, index) => {
                  const isVideo =
                    comment.mediaInfoList?.[index]?.mediaType === "VIDEO" ||
                    src.match(/\.(mp4|webm|mov)(\?|$)/i);

                  return (
                    <a
                      key={`${comment.id}-img-${index}`}
                      href={src}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700/90 dark:bg-zinc-950"
                    >
                      {isVideo ? (
                        <video
                          src={src}
                          className="h-40 w-75 object-cover"
                          controls
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={src}
                          alt=""
                          className="h-40 w-75 object-cover"
                        />
                      )}
                    </a>
                  );
                })}
              </div>
            ) : null}

            <footer className="flex flex-wrap items-center gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <div
                className="relative"
                onMouseEnter={() => {
                  clearPickerTimer();
                  if (openReactionPickerFor !== comment.id) {
                    onToggleReactionPicker(comment.id);
                  }
                }}
                onMouseLeave={() => {
                  clearPickerTimer();
                  pickerCloseTimer.current = setTimeout(() => {
                    if (openReactionPickerFor === comment.id) {
                      onToggleReactionPicker(comment.id);
                    }
                  }, 300);
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (selectedReaction) {
                      setLocalVotes((v) => v - 1); 
                      onRemoveReaction(comment.id);
                    } else {
                      onToggleReactionPicker(comment.id);
                    }
                  }}  
                  className={[
                    "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border text-xs font-medium transition-all select-none",
                    selectedReaction
                      ? "border-orange-400/60 bg-orange-50 text-orange-600 dark:border-orange-500/40 dark:bg-orange-500/10 dark:text-orange-300"
                      : "border-zinc-200 bg-zinc-50 text-zinc-500 hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-400 dark:hover:bg-zinc-800",
                  ].join(" ")}
                >
                  <span
                    className="text-sm leading-none transition-transform duration-150"
                    style={{
                      transform: selectedReaction ? "scale(1.2)" : "scale(1)",
                    }}
                  >
                    {selectedReaction
                      ? reactionMeta[selectedReaction].emoji
                      : "👍"}
                  </span>

                  {/* Hiển thị số lượng cảm xúc của comment  */}
                  <span className="tabular-nums">{localVotes || 0 }</span>




                  {selectedReaction ? (
                    <span className="text-[11px]">
                      {reactionMeta[selectedReaction].label}
                    </span>
                  ) : (
                    <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                      Cảm xúc
                    </span>
                  )}
                </button>

                {openReactionPickerFor === comment.id && (
                  <div
                    className="absolute bottom-[calc(100%+8px)] left-0 z-30 flex items-center gap-0.5 rounded-full border border-zinc-200 bg-white px-2 py-1.5 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
                    onMouseEnter={() => {
                      clearPickerTimer();
                    }}
                    onMouseLeave={() => {
                      clearPickerTimer();
                      pickerCloseTimer.current = setTimeout(() => {
                        onToggleReactionPicker(comment.id);
                      }, 200);
                    }}
                    style={{ animation: "reactionPopIn 0.12s ease-out" }}
                  >
                    {(Object.keys(reactionMeta) as LocalReactionType[]).map(
                      (reaction) => (
                        <button
                          key={reaction}
                          type="button"
                          onClick={() => {
                            if (!selectedReaction) setLocalVotes((v) => v + 1); // ← thêm dòng này, chỉ tăng nếu chưa react
                            onSelectReaction(comment.id, reaction);
                          }}
                          title={reactionMeta[reaction].label}
                          className={[
                            "relative flex size-9 items-center justify-center rounded-full text-xl transition-all duration-100 hover:bg-zinc-100 dark:hover:bg-zinc-800",
                            selectedReaction === reaction
                              ? "bg-orange-50 dark:bg-orange-500/10"
                              : "",
                          ].join(" ")}
                          onMouseEnter={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.transform = "scale(1.4) translateY(-4px)";
                          }}
                          onMouseLeave={(e) => {
                            (
                              e.currentTarget as HTMLButtonElement
                            ).style.transform = "scale(1)";
                          }}
                        >
                          {reactionMeta[reaction].emoji}
                          {selectedReaction === reaction && (
                            <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-orange-400" />
                          )}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </div>

              <button
                className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                type="button"
                onClick={() => onOpenReply(comment.id)}
              >
                <MessageCircle className="size-4" />
                Bình luận
              </button>
              <button
                className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                type="button"
                onClick={() => onOpenShare(comment.id)}
              >
                <Share2 className="size-4" />
                Share
              </button>
              {hasReplies && (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-700 dark:bg-zinc-800/90 dark:text-zinc-300">
                  {comment.replies?.length} phản hồi
                </span>
              )}
            </footer>

            {replyTargetId === comment.id && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2">
                  {/* Input có icon bên trong, giống input cha */}
                  <div className="relative flex-1">
                    <Input
                      value={replyDraft}
                      onChange={(event) =>
                        onReplyDraftChange(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          onSubmitReply(comment.id);
                        }
                      }}
                      placeholder={`Trả lời ${comment.author}...`}
                      className="h-8 rounded-full border-zinc-300 bg-white px-5 pr-[44px] text-sm text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                      disabled={isSubmitting}
                    />
                    <div className="absolute top-1/2 right-2 -translate-y-1/2">
                      <button
                        type="button"
                        title="Đính kèm ảnh/video"
                        onClick={onPickReplyImages}
                        disabled={
                          replyImageUrls.length >= MAX_COMMENT_IMAGES ||
                          isSubmitting
                        }
                        className="grid size-7 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-zinc-800"
                      >
                        <ImageIcon className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Nút Gửi */}
                  <button
                    type="button"
                    onClick={() => onSubmitReply(comment.id)}
                    disabled={isSubmitting}
                    className="h-8 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Gửi
                  </button>

                  {/* Nút Hủy */}
                  <button
                    type="button"
                    onClick={onCancelReply}
                    disabled={isSubmitting}
                    className="h-8 rounded-full border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  >
                    Hủy
                  </button>
                </div>

                {/* Preview ảnh/video đã chọn */}
                {replyImageUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 pl-1">
                    {replyImageUrls.map((src, index) => (
                      <div
                        key={`reply-prev-${index}`}
                        className="relative inline-block overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
                      >
                        {src.isVideo ? (
                          <>
                            <video
                              src={src.url}
                              className="h-16 w-16 object-cover"
                              muted
                              playsInline
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <div className="grid size-5 place-items-center rounded-full bg-white/80">
                                <div className="size-0 border-[5px] border-transparent border-l-8 border-l-zinc-800 ml-0.5" />
                              </div>
                            </div>
                          </>
                        ) : (
                          <img
                            src={src.url}
                            alt=""
                            className="h-16 w-16 object-cover"
                          />
                        )}
                        <button
                          type="button"
                          title="Xóa"
                          onClick={() => {
                            onRemoveReplyImage(index);
                            onRemoveReplyImageFiles(index);
                          }}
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

          {/* Dropdown menu */}
          <CommentMenuDropdown
            commentId={comment.id}
            onDelete={onDeleteComment}
          />
        </div>
      </article>

      {/* Replies */}
      {hasReplies && (
        <div className="ml-10 mt-1 space-y-1">
          {comment.replies?.map((reply) => (
            <CommentTreeItem
              key={reply.id}
              comment={reply}
              reactionByCommentId={reactionByCommentId}
              openReactionPickerFor={openReactionPickerFor}
              replyTargetId={replyTargetId}
              replyDraft={replyDraft}
              currentUserId={currentUserId}
              onToggleReactionPicker={onToggleReactionPicker}
              onSelectReaction={onSelectReaction}
              onRemoveReaction={onRemoveReaction}
              onOpenReply={onOpenReply}
              onReplyDraftChange={onReplyDraftChange}
              onSubmitReply={onSubmitReply}
              onCancelReply={onCancelReply}
              onOpenShare={onOpenShare}
              onDeleteComment={onDeleteComment}
              replyImageUrls={replyImageUrls}
              replyImageFiles={replyImageFiles}
              onPickReplyImages={onPickReplyImages}
              onRemoveReplyImage={onRemoveReplyImage}
              onRemoveReplyImageFiles={onRemoveReplyImageFiles}
              isSubmitting={isSubmitting}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function PostComments({
  postId,
  focusCommentInput = false,
  reactionReport,
  userReaction,
  onCommentCountChange,
}: PostCommentsProps) {
  const user = useAppSelector((state) => state.auth.user);
  const [commentItems, setCommentItems] = useState<PostComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [activeTab, setActiveTab] = useState<DetailTab>("comments");
  const [selectedReaction, setSelectedReaction] =
    useState<LocalReactionType>("like");
  const [commentInput, setCommentInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [openReactionPickerFor, setOpenReactionPickerFor] = useState<
    number | null
  >(null);
  const [reactionByCommentId, setReactionByCommentId] = useState<
    Record<number, LocalReactionType | undefined>
  >({});
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null);
  const [replyDraft, setReplyDraft] = useState("");

  const [mainCommentImageFiles, setMainCommentImageFiles] = useState<File[]>(
    [],
  );

  const [replyImageFiles, setReplyImageFiles] = useState<File[]>([]);

  const [mainCommentImageUrls, setMainCommentImageUrls] = useState<
    { url: string; isVideo: boolean }[]
  >([]);
  const [replyImageUrls, setReplyImageUrls] = useState<
    { url: string; isVideo: boolean }[]
  >([]);
  const [postShareDialogOpen, setPostShareDialogOpen] = useState(false);
  const [shareDialogCommentId, setShareDialogCommentId] = useState<
    number | null
  >(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const mainCommentFileInputRef = useRef<HTMLInputElement>(null);
  const replyFileInputRef = useRef<HTMLInputElement>(null);

  const totalComments = countAllComments(commentItems);

  useEffect(() => {
    onCommentCountChange?.(totalComments);
  }, [totalComments, onCommentCountChange]);

  const reactionCounts = useMemo(() => {
    const report = reactionReport;
    if (!report) {
      return {
        all: mockReactionUsers.length,
        like: mockReactionUsers.filter((item) => item.reaction === "like")
          .length,
        love: mockReactionUsers.filter((item) => item.reaction === "love")
          .length,
        haha: mockReactionUsers.filter((item) => item.reaction === "haha")
          .length,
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
      return mockReactionUsers.filter(
        (item) => item.reaction === selectedReaction,
      );
    }
    const apiToLocal: Record<string, LocalReactionType> = {
      LIKE: "like",
      LOVE: "love",
      HAHA: "haha",
      WOW: "wow",
      SAD: "sad",
      ANGRY: "angry",
    };
    const localReaction = apiToLocal[selectedReaction.toUpperCase()];
    const usersKey =
      `${localReaction}Users` as keyof PostReactionReportResponse;
    const users = (report[usersKey] ?? []) as {
      userId: number;
      fullName: string;
      avatarUrl?: string;
      ward?: string;
      province?: string;
    }[];
    return users.map((u) => ({
      id: u.userId,
      name: u.fullName,
      avatarSrc: u.avatarUrl ?? "",
      headline:
        [u.ward, u.province].filter(Boolean).join(" • ") || "Thành viên",
      reaction: localReaction,
    }));
  }, [selectedReaction, reactionReport]);

  const topReactionEmoji = useMemo(() => {
    const report = reactionReport;
    if (!report?.reactionCounts) return null;
    const entries = Object.entries(report.reactionCounts) as [
      ApiReactionType,
      number,
    ][];
    const top = entries.reduce(
      (max, [type, count]) => (count > max.count ? { type, count } : max),
      { type: "LIKE" as ApiReactionType, count: 0 },
    );
    if (top.count === 0) return null;
    const localReaction = apiToLocalReaction[top.type];
    return reactionMeta[localReaction]?.emoji ?? null;
  }, [reactionReport]);

  const fetchComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const res = await commentAPI.getPostComments(postId);
      const rawData = extractData<CommentResponse[][] | CommentResponse[]>(res);
      const data: CommentResponse[] = Array.isArray(rawData?.[0])
        ? (rawData as CommentResponse[][])[0]
        : (rawData as CommentResponse[]);
      if (isSuccess(res) && data?.length) {
        setCommentItems(data.map((c) => apiCommentToPostComment(c)));

        // Initialize reactionByCommentId from API userReactionComment
        const reactionMap: Record<number, LocalReactionType | undefined> = {};
        const apiToLocal: Record<string, LocalReactionType> = {
          LIKE: "like",
          LOVE: "love",
          HAHA: "haha",
          WOW: "wow",
          SAD: "sad",
          ANGRY: "angry",
        };
        const collectReactions = (comments: CommentResponse[]) => {
          for (const c of comments) {
            if (c.userReactionComment && c.commentId) {
              const local = apiToLocal[c.userReactionComment.toUpperCase()];
              if (local) reactionMap[c.commentId] = local;
            }
            if (c.commentChildrenResponse?.length) {
              collectReactions(c.commentChildrenResponse);
            }
          }
        };
        collectReactions(data);
        setReactionByCommentId(reactionMap);
      }
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    } finally {
      setLoadingComments(false);
    }
  }, [postId]);

  useEffect(() => {
    if (postId) fetchComments();
  }, [postId, fetchComments]);
  useEffect(() => {
    if (!focusCommentInput) return;
    setActiveTab("comments");
    const timer = window.setTimeout(
      () => commentInputRef.current?.focus(),
      120,
    );
    return () => window.clearTimeout(timer);
  }, [focusCommentInput]);

  const handleSubmitComment = async () => {
    const content = commentInput.trim();
    if (!content && mainCommentImageFiles.length === 0) return;
    if (!user || !postId) {
      toast.error("Vui lòng đăng nhập để bình luận");
      return;
    }

    setIsSubmittingComment(true);
    const savedInput = commentInput;
    const savedFiles = [...mainCommentImageFiles];
    setCommentInput("");
    setMainCommentImageUrls([]);
    setMainCommentImageFiles([]);
    setShowEmojiPicker(false);
    commentInputRef.current?.focus();

    try {
      const res = await commentAPI.createComment({
        postId,
        content: savedInput,
        commentParentId: null,
      });
      debugger;

      if (isSuccess(res)) {
        const rawExtracted = extractData<CommentResponse | CommentResponse[]>(
          res,
        );
        const apiComment = Array.isArray(rawExtracted)
          ? rawExtracted[0]
          : rawExtracted;

        console.log(
          "Test:",
          apiComment &&
            apiComment.commentId !== undefined &&
            apiComment.commentId !== null,
        );
        if (
          apiComment &&
          apiComment.commentId !== undefined &&
          apiComment.commentId !== null
        ) {
          const newComment: PostComment = {
            id: apiComment.commentId,
            author: user.fullName,
            time: formatTimeAgo(apiComment.createdAt),
            content: apiComment.content,
            votes: 0,
            avatarFallback: getAvatarFallback(user.fullName),
            avatarSrc: apiComment.userAvatarUrl ?? undefined,
            imageUrls: apiComment.mediaInfoList?.map((m) => m.publicUrl) ?? [],
            commentId: apiComment.commentId,
            createdAt: apiComment.createdAt,
            updatedAt: apiComment.updatedAt,
          };
          setCommentItems((prev) => [newComment, ...prev]);
          toast.success("Đã đăng bình luận");

          if (savedFiles.length > 0) {
            try {
              const uploadedMedia = await uploadCommentMedia(
                savedFiles,
                apiComment.commentId,
              );
              await commentAPI.updateComment(apiComment.commentId, {
                postId,
                content: savedInput,
                commentParentId: null,
                mediaList: uploadedMedia,
              });
              // Cập nhật lại imageUrls sau khi upload thành công
              const newImageUrls = uploadedMedia.map((m) => m.publicUrl);
              const commentId = apiComment.commentId!;
              setCommentItems((prev) =>
                updateCommentMediaInTree(prev, commentId, newImageUrls),
              );
            } catch (uploadErr) {
              console.error("Upload comment media failed:", uploadErr);
            }
          }
        } else {
          toast.error("Không nhận được ID bình luận từ máy chủ");
        }
      } else {
        toast.error(res.status?.message ?? "Không thể đăng bình luận");
      }
    } catch (err) {
      const errObj = err as { message?: string; status?: { message?: string } };
      toast.error(
        errObj.status?.message ?? errObj.message ?? "Không thể đăng bình luận",
      );
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // reply vào bình luận đã có sẵn
  const handleSubmitReply = async (targetCommentId: number) => {
    const content = replyDraft.trim();
    if (!content && replyImageFiles.length === 0) return;
    if (!user || !postId) {
      toast.error("Vui lòng đăng nhập để trả lời bình luận");
      return;
    }

    setIsSubmittingReply(true);
    const savedContent = replyDraft;
    const savedFiles = [...replyImageFiles];
    const savedTargetId = targetCommentId;

    try {
      const res = await commentAPI.createComment({
        postId,
        content: savedContent,
        commentParentId: savedTargetId,
      });

      if (isSuccess(res)) {
        const rawExtracted = extractData<CommentResponse | CommentResponse[]>(
          res,
        );
        const apiComment = Array.isArray(rawExtracted)
          ? rawExtracted[0]
          : rawExtracted;

        if (
          apiComment &&
          apiComment.commentId !== undefined &&
          apiComment.commentId !== null
        ) {
          const newReply: PostComment = {
            id: apiComment.commentId,
            author: user.fullName,
            time: formatTimeAgo(apiComment.createdAt),
            content: apiComment.content,
            votes: 0,
            avatarFallback: getAvatarFallback(user.fullName),
            avatarSrc: apiComment.userAvatarUrl || undefined,
            imageUrls: apiComment.mediaInfoList?.map((m) => m.publicUrl) ?? [],
            commentId: apiComment.commentId,
            createdAt: apiComment.createdAt,
            updatedAt: apiComment.updatedAt,
          };

          setCommentItems((prev) =>
            addReplyToTree(prev, savedTargetId, newReply),
          );
          toast.success("Đã trả lời bình luận");

          setReplyDraft("");
          setReplyImageUrls([]);
          setReplyImageFiles([]);
          setReplyTargetId(null);

          if (savedFiles.length > 0) {
            try {
              const uploadedMedia = await uploadCommentMedia(
                savedFiles,
                apiComment.commentId,
              );
              await commentAPI.updateComment(apiComment.commentId, {
                postId,
                content: savedContent,
                commentParentId: savedTargetId,
                mediaList: uploadedMedia,
              });
              // Cập nhật lại imageUrls sau khi upload thành công
              const newImageUrls = uploadedMedia.map((m) => m.publicUrl);
              const commentId = apiComment.commentId!;
              setCommentItems((prev) =>
                updateCommentMediaInTree(prev, commentId, newImageUrls),
              );
            } catch (uploadErr) {
              console.error("Upload reply media failed:", uploadErr);
            }
          }
        } else {
          toast.error("Không nhận được ID bình luận từ máy chủ");
        }
      } else {
        toast.error(res.status?.message ?? "Không thể trả lời bình luận");
      }
    } catch (err) {
      console.error("Failed to submit reply:", err);
      const errObj = err as { message?: string; status?: { message?: string } };
      toast.error(
        errObj.status?.message ??
          errObj.message ??
          "Không thể trả lời bình luận",
      );
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleToggleReactionPicker = (commentId: number) => {
    setOpenReactionPickerFor((prev) => (prev === commentId ? null : commentId));
  };

  const handleSelectReaction = async (
    commentId: number,
    reaction: LocalReactionType,
  ) => {
    setReactionByCommentId((prev) => ({ ...prev, [commentId]: reaction }));
    setOpenReactionPickerFor(null);
    try {
      await commentAPI.reactToComment(commentId, localToApiReaction[reaction]);
    } catch (err) {
      console.error("Failed to react to comment:", err);
      setReactionByCommentId((prev) => {
        const next = { ...prev };
        delete next[commentId];
        return next;
      });
      toast.error("Không thể thả cảm xúc");
    }
  };

  const handleRemoveReaction = async (commentId: number) => {
    const prev = reactionByCommentId[commentId];
    setReactionByCommentId((prev) => {
      const next = { ...prev };
      delete next[commentId];
      return next;
    });
    try {
      await commentAPI.removeReactionFromComment(commentId);
    } catch (err) {
      console.error("Failed to remove reaction:", err);
      if (prev) setReactionByCommentId((p) => ({ ...p, [commentId]: prev }));
      toast.error("Không thể gỡ cảm xúc");
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      const res = await commentAPI.deleteComment(commentId);
      if (isSuccess(res)) {
        setCommentItems((prev) => removeCommentFromTree(prev, commentId));
        toast.success("Đã xóa bình luận");
      } else {
        toast.error(res.status?.message ?? "Không thể xóa bình luận");
      }
    } catch (err) {
      console.error("Failed to delete comment:", err);
      toast.error("Không thể xóa bình luận");
    }
  };

  function ShareDialog({
    open,
    onOpenChange,
    shareUrl,
    title = "Chia sẻ bài viết",
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    shareUrl: string;
    title?: string;
  }) {
    const [copied, setCopied] = useState(false);

    const shareApps = [
      {
        name: "Nhúng",
        icon: (
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M8.7 15.9L4.8 12l3.9-3.9c.39-.39.39-1.01 0-1.4-.39-.39-1.01-.39-1.4 0l-4.59 4.59c-.39.39-.39 1.02 0 1.41l4.59 4.6c.39.39 1.01.39 1.4 0 .39-.39.39-1.01 0-1.41zm6.6 0l3.9-3.9-3.9-3.9c-.39-.39-.39-1.01 0-1.4.39-.39 1.01-.39 1.4 0l4.59 4.59c.39.39.39 1.02 0 1.41l-4.59 4.6c-.39.39-1.01.39-1.4 0-.39-.39-.39-1.01 0-1.41z" />
          </svg>
        ),
        bg: "bg-zinc-700",
        action: () => {
          navigator.clipboard.writeText(
            `<iframe src="${shareUrl}" width="560" height="315" frameborder="0" allowfullscreen></iframe>`,
          );
          toast.success("Đã sao chép mã nhúng");
        },
      },
      {
        name: "Facebook",
        icon: (
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
        ),
        bg: "bg-[#1877F2]",
        action: () =>
          window.open(
            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
            "_blank",
          ),
      },
      {
        name: "Tin nhắn",
        icon: (
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
          </svg>
        ),
        bg: "bg-gradient-to-br from-purple-500 to-blue-500",
        action: () =>
          window.open(`sms:?body=${encodeURIComponent(shareUrl)}`, "_blank"),
      },
      {
        name: "WhatsApp",
        icon: (
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        ),
        bg: "bg-[#25D366]",
        action: () =>
          window.open(
            `https://wa.me/?text=${encodeURIComponent(shareUrl)}`,
            "_blank",
          ),
      },
      {
        name: "X",
        icon: (
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.264 5.633zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        ),
        bg: "bg-black",
        action: () =>
          window.open(
            `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`,
            "_blank",
          ),
      },
      {
        name: "Telegram",
        icon: (
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
          </svg>
        ),
        bg: "bg-[#26A5E4]",
        action: () =>
          window.open(
            `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`,
            "_blank",
          ),
      },
      {
        name: "Email",
        icon: (
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
          </svg>
        ),
        bg: "bg-zinc-600",
        action: () =>
          window.open(
            `mailto:?subject=Chia sẻ bài viết&body=${encodeURIComponent(shareUrl)}`,
          ),
      },
    ];

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    };

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
          <DialogTitle className="text-center text-zinc-900 dark:text-zinc-50">
            {title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Chọn cách chia sẻ
          </DialogDescription>

          {/* App icons row */}
          <div className="mt-2 flex items-start gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full dark:[&::-webkit-scrollbar-thumb]:bg-zinc-700 [&::-webkit-scrollbar-track]:bg-transparent">
            {shareApps.map((app) => (
              <button
                key={app.name}
                type="button"
                onClick={() => {
                  app.action();
                }}
                className="flex shrink-0 flex-col items-center gap-2"
              >
                <div
                  className={`grid size-12 place-items-center rounded-full text-white transition hover:opacity-80 ${app.bg}`}
                >
                  {app.icon}
                </div>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{app.name}</span>
              </button>
            ))}
          </div>

          <div className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />

          {/* Copy link row */}
          <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-950/70">
            <p className="min-w-0 flex-1 truncate text-sm text-zinc-600 dark:text-zinc-300">
              {shareUrl}
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className={[
                "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                copied
                  ? "bg-emerald-500 text-white hover:bg-emerald-600"
                  : "bg-zinc-200 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600",
              ].join(" ")}
            >
              {copied ? "Đã sao chép!" : "Sao chép"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
      {/* Buttons */}
      <div id="comments" className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("reactions")}
          className={[
            "group inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm transition-all duration-150",
            activeTab === "reactions"
              ? "border-orange-500/40 bg-orange-500/10 font-semibold text-orange-600 shadow-sm shadow-orange-900/20 dark:border-orange-500/40 dark:bg-orange-500/10 dark:font-semibold dark:text-orange-300 dark:shadow-orange-900/20"
              : "border-zinc-300 bg-white font-normal text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700/60 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200",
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
                  ? "text-orange-500 dark:text-orange-400"
                  : "text-zinc-500 group-hover:text-zinc-800 dark:text-zinc-500 dark:group-hover:text-zinc-300",
              ].join(" ")}
            />
          )}
          <span>{reactionCounts.all}</span>
          <span
            className={[
              "hidden text-[11px] sm:inline",
              activeTab === "reactions"
                ? "text-orange-500/70 dark:text-orange-400/70"
                : "text-zinc-500 dark:text-zinc-600",
            ].join(" ")}
          >
            Cảm xúc
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("comments")}
          className={[
            "group inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm transition-all duration-150",
            activeTab === "comments"
              ? "border-blue-500/40 bg-blue-500/10 font-semibold text-blue-600 shadow-sm shadow-blue-900/20 dark:border-blue-500/40 dark:bg-blue-500/10 dark:font-semibold dark:text-blue-300 dark:shadow-blue-900/20"
              : "border-zinc-300 bg-white font-normal text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700/60 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200",
          ].join(" ")}
        >
          <MessageCircle
            className={[
              "size-3.5 transition-transform duration-150 group-hover:scale-110",
              activeTab === "comments"
                ? "text-blue-500 dark:text-blue-400"
                : "text-zinc-500 group-hover:text-zinc-800 dark:text-zinc-500 dark:group-hover:text-zinc-300",
            ].join(" ")}
          />
          <span>{totalComments}</span>
          <span
            className={[
              "hidden text-[11px] sm:inline",
              activeTab === "comments"
                ? "text-blue-500/70 dark:text-blue-400/70"
                : "text-zinc-500 dark:text-zinc-600",
            ].join(" ")}
          >
            Bình luận
          </span>
        </button>

        <button
          type="button"
          onClick={() => setPostShareDialogOpen(true)}
          className="group inline-flex h-9 items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-sm font-normal text-zinc-800 transition-all duration-150 hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700/60 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <Share2 className="size-3.5 text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-zinc-800 dark:text-zinc-500 dark:group-hover:text-zinc-300" />
          <span className="hidden sm:inline">Chia sẻ</span>
        </button>

        <button
          type="button"
          onClick={(event) => event.stopPropagation()}
          className="group inline-flex h-10 items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-sm font-normal text-zinc-800 transition-all duration-150 hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700/60 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <ShieldCheck className="size-4 text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-zinc-800 dark:text-zinc-500 dark:group-hover:text-zinc-300" />
          <span className="text-sm">Đánh giá</span>
        </button>
      </div>

      {activeTab === "comments" ? (
        <>
          <div className="mb-4">
            {/* Main comment input */}
            <input
              ref={mainCommentFileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={async (event) => {
                const added = await filesToDataUrlPreviews(
                  event.target.files,
                  mainCommentImageUrls.length,
                );
                if (added.length) {
                  const newFiles = Array.from(event.target.files ?? [])
                    .filter(
                      (f) =>
                        f.type.startsWith("image/") ||
                        f.type.startsWith("video/"),
                    )
                    .slice(0, MAX_COMMENT_IMAGES - replyImageUrls.length);
                  setMainCommentImageUrls((prev) =>
                    [...prev, ...added].slice(0, MAX_COMMENT_IMAGES),
                  );
                  setMainCommentImageFiles((prev) =>
                    [...prev, ...newFiles].slice(0, MAX_COMMENT_IMAGES),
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
                  className="h-8 rounded-full border-zinc-300 bg-white px-5 pr-[88px] text-base text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                  disabled={isSubmittingComment}
                />
                <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => mainCommentFileInputRef.current?.click()}
                    disabled={
                      mainCommentImageUrls.length >= MAX_COMMENT_IMAGES ||
                      isSubmittingComment
                    }
                    className="grid size-7 place-items-center rounded-full text-zinc-600 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    title="Đính kèm ảnh"
                  >
                    <ImageIcon className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker((prev) => !prev)}
                    className="grid size-7 place-items-center rounded-full text-base transition hover:bg-zinc-200 dark:hover:bg-zinc-800"
                    title="Thêm emoji"
                  >
                    😊
                  </button>
                </div>
                {showEmojiPicker ? (
                  <div className="absolute top-[calc(100%+8px)] right-0 z-20 flex flex-wrap gap-1 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                    {quickEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setCommentInput((prev) => `${prev}${emoji}`);
                          commentInputRef.current?.focus();
                        }}
                        className="grid size-8 place-items-center rounded-md text-lg transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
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
                disabled={isSubmittingComment}
                className="h-10 rounded-full border border-zinc-300 bg-white px-4 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Gửi
              </button>
            </div>
            {mainCommentImageUrls.length ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {mainCommentImageUrls.map((src, index) => (
                  <div
                    key={`main-prev-${index}`}
                    className="relative inline-block overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
                  >
                    {src.isVideo ? (
                      <>
                        <video
                          src={src.url}
                          className="h-20 w-20 object-cover"
                          muted
                          playsInline
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <div className="grid size-6 place-items-center rounded-full bg-white/80">
                            <div className="size-0 border-[6px] border-transparent border-l-10 border-l-zinc-800 ml-0.5" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <img
                        src={src.url}
                        alt=""
                        className="h-20 w-20 object-cover"
                      />
                    )}
                    <button
                      type="button"
                      title="Xóa ảnh"
                      onClick={() => {
                        setMainCommentImageUrls((prev) =>
                          prev.filter((_, i) => i !== index),
                        );
                        setMainCommentImageFiles((prev) =>
                          prev.filter((_, i) => i !== index),
                        );
                      }}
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
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={async (event) => {
              const added = await filesToDataUrlPreviews(
                event.target.files,
                replyImageUrls.length,
              );
              if (added.length) {
                const newFiles = Array.from(event.target.files ?? [])
                  .filter(
                    (f) =>
                      f.type.startsWith("image/") ||
                      f.type.startsWith("video/"),
                  )
                  .slice(0, MAX_COMMENT_IMAGES - replyImageUrls.length);
                setReplyImageUrls((prev) =>
                  [...prev, ...added].slice(0, MAX_COMMENT_IMAGES),
                );
                setReplyImageFiles((prev) =>
                  [...prev, ...newFiles].slice(0, MAX_COMMENT_IMAGES),
                );
              }
              event.target.value = "";
            }}
          />

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <button
              className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-300"
              type="button"
            >
              Sort by:{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                Best
              </span>
              <ChevronDown className="size-4 text-zinc-500 dark:text-zinc-400" />
            </button>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
              <Input
                placeholder="Search comments"
                className="h-8 w-[220px] rounded-full border-zinc-300 bg-white pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              />
            </div>
          </div>

          <div className="space-y-4">
            {loadingComments ? (
              <div className="space-y-4">
                {/* Skeleton comment 1 */}
                <div className="flex gap-3">
                  <div className="size-8 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-200/50 dark:bg-zinc-800/50" />
                    <div className="flex gap-4">
                      <div className="h-3 w-12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-3 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  </div>
                </div>
                {/* Skeleton comment 2 */}
                <div className="flex gap-3">
                  <div className="size-8 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-12 w-3/4 animate-pulse rounded-lg bg-zinc-200/50 dark:bg-zinc-800/50" />
                    <div className="flex gap-4">
                      <div className="h-3 w-10 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-3 w-14 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  </div>
                </div>
                {/* Skeleton comment 3 */}
                <div className="flex gap-3">
                  <div className="size-8 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-8 w-full animate-pulse rounded-lg bg-zinc-200/50 dark:bg-zinc-800/50" />
                    <div className="flex gap-4">
                      <div className="h-3 w-14 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-3 w-12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  </div>
                </div>
              </div>
            ) : commentItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageCircle className="mb-3 size-12 text-zinc-400 dark:text-zinc-600" />
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-400">
                  Chưa có bình luận nào
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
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
                  currentUserId={user?.userId}
                  onToggleReactionPicker={handleToggleReactionPicker}
                  onSelectReaction={handleSelectReaction}
                  onRemoveReaction={handleRemoveReaction}
                  onOpenReply={(commentId) => {
                    setReplyTargetId(commentId);
                    setReplyDraft("");
                    setReplyImageUrls([]);
                    setReplyImageFiles([]);
                  }}
                  onReplyDraftChange={setReplyDraft}
                  onSubmitReply={handleSubmitReply}
                  onCancelReply={() => {
                    setReplyTargetId(null);
                    setReplyDraft("");
                    setReplyImageUrls([]);
                    setReplyImageFiles([]);
                  }}
                  onOpenShare={(commentId) =>
                    setShareDialogCommentId(commentId)
                  }
                  onDeleteComment={handleDeleteComment}
                  replyImageUrls={replyImageUrls}
                  replyImageFiles={replyImageFiles}
                  onPickReplyImages={() => replyFileInputRef.current?.click()}
                  onRemoveReplyImage={(index) =>
                    setReplyImageUrls((prev) =>
                      prev.filter((_, i) => i !== index),
                    )
                  }
                  onRemoveReplyImageFiles={(index) =>
                    setReplyImageFiles((prev) =>
                      prev.filter((_, i) => i !== index),
                    )
                  }
                  isSubmitting={isSubmittingReply}
                />
              ))
            )}
          </div>
        </>
      ) : (
        /* Reactions tab */
        <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800/60 dark:bg-zinc-900/40">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
                <span className="text-sm">❤️</span>
              </div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Cảm xúc bài viết
              </h3>
            </div>
            <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700/60 dark:bg-zinc-800/80 dark:text-zinc-300">
              {reactionCounts.all} lượt
            </span>
          </div>

          <div className="mb-4 flex flex-wrap justify-between gap-1.5">
            {(Object.keys(reactionMeta) as LocalReactionType[]).map(
              (reaction) => (
                <button
                  key={reaction}
                  type="button"
                  onClick={() => setSelectedReaction(reaction)}
                  className={[
                    "inline-flex items-center justify-between gap-1 rounded-full border px-2 py-1.5 text-xs font-medium shadow-sm transition-all duration-150",
                    selectedReaction === reaction
                      ? "border-orange-500/60 bg-orange-500/10 text-orange-600 shadow-orange-900/20 dark:border-orange-500/60 dark:bg-orange-500/10 dark:text-orange-300 dark:shadow-orange-900/20"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700/60 dark:bg-zinc-800/60 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200",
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
                        ? "bg-orange-500/10 text-orange-600 dark:bg-orange-500/10 dark:text-orange-300"
                        : "bg-zinc-100 text-zinc-500 dark:bg-zinc-700/60 dark:text-zinc-500",
                    ].join(" ")}
                  >
                    {reactionCounts[reaction as keyof typeof reactionCounts] ??
                      0}
                  </span>
                </button>
              ),
            )}
          </div>

          <div className="mb-3 h-px bg-zinc-200 dark:bg-zinc-700/50" />

          <div className="max-h-[360px] space-y-1.5 overflow-y-auto pr-0.5 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-300 dark:[&::-webkit-scrollbar-thumb]:bg-zinc-700 [&::-webkit-scrollbar-track]:bg-transparent">
            {filteredReactionUsers.map((u, index) => (
              <article
                key={u.id}
                className="group flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 transition-all duration-150 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800/60 dark:bg-zinc-900/40 dark:hover:border-zinc-700/60 dark:hover:bg-zinc-800/60"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="relative shrink-0">
                  <Avatar className="size-9 ring-1 ring-zinc-200 ring-offset-2 transition group-hover:ring-zinc-300 dark:ring-zinc-700/60 dark:ring-offset-zinc-950 dark:group-hover:ring-zinc-600">
                    <AvatarImage src={u.avatarSrc} alt={u.name} />
                    <AvatarFallback className="bg-zinc-100 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {u.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full border border-zinc-200 bg-white text-[10px] leading-none dark:border-zinc-800 dark:bg-zinc-900">
                    {reactionMeta[u.reaction].emoji}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-900 group-hover:text-black dark:text-zinc-100 dark:group-hover:text-white">
                    {u.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-400">
                    {u.headline}
                  </p>
                </div>
                <span
                  className={[
                    "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
                    u.reaction === "love"
                      ? "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-800/50 dark:bg-pink-950/50 dark:text-pink-300"
                      : u.reaction === "haha"
                        ? "border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-800/50 dark:bg-yellow-950/50 dark:text-yellow-300"
                        : u.reaction === "wow"
                          ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/50 dark:bg-blue-950/50 dark:text-blue-300"
                          : u.reaction === "sad"
                            ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800/50 dark:bg-indigo-950/50 dark:text-indigo-300"
                            : u.reaction === "angry"
                              ? "border-red-200 bg-red-50 text-red-700 dark:border-red-800/50 dark:bg-red-950/50 dark:text-red-300"
                              : "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700/50 dark:bg-zinc-800/50 dark:text-zinc-300",
                  ].join(" ")}
                >
                  {reactionMeta[u.reaction].label}
                </span>
              </article>
            ))}

            {filteredReactionUsers.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <span className="text-3xl opacity-30">😶</span>
                <p className="text-sm text-zinc-500 dark:text-zinc-500">
                  Chưa có ai thả cảm xúc này
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <ShareDialog
        open={postShareDialogOpen}
        onOpenChange={setPostShareDialogOpen}
        shareUrl={`${window.location.origin}${window.location.pathname}`}
        title="Chia sẻ bài viết"
      />

      {/* Share comment dialog */}
      <ShareDialog
        open={shareDialogCommentId !== null}
        onOpenChange={(open) => {
          if (!open) setShareDialogCommentId(null);
        }}
        shareUrl={
          shareDialogCommentId !== null
            ? `${window.location.origin}/post/share?commentId=${shareDialogCommentId}`
            : ""
        }
        title="Chia sẻ bình luận"
      />
    </section>
  );
}
