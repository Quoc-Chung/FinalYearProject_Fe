import {
  Image as ImageIcon,
  MessageCircle,
  Share2,
  ShieldCheck,
  Smartphone,
  Star,
  ThumbsUp,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
} from "lucide-react";
import { useState, type MouseEvent, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { Post } from "@/components/client/post/types";
import {
  addReaction,
  updateReaction,
  deleteReaction,
  getPostReaction,
  type ReactionType,
} from "@/api/reaction/reactionAPI";
import { toast } from "sonner";
import { useAppSelector } from "@/store/index";

// ─── Types ───────────────────────────────────────────────────────────────────

type MockReview = {
  id: number;
  name: string;
  avatar: string;
  locationTime: string;
  rating: number;
  content: string;
  images?: string[];
};

type ReactionOption = {
  id: ReactionType;
  emoji: string;
  label: string;
};

// Matches the API response shape
type MediaItem = {
  imageId: number;
  mediaType: "IMAGE" | "VIDEO";
  publicUrl: string;
  thumbnailUrl: string | null;
  sortOrder: number;
  width: number;
  height: number;
  duration: number | null;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const reactionOptions: ReactionOption[] = [
  { id: "LIKE", emoji: "👍", label: "Thích" },
  { id: "LOVE", emoji: "❤️", label: "Yêu thích" },
  { id: "HAHA", emoji: "😂", label: "Haha" },
  { id: "WOW", emoji: "😮", label: "Wow" },
  { id: "SAD", emoji: "😢", label: "Buồn" },
  { id: "ANGRY", emoji: "😡", label: "Giận" },
];

const mockSellerReviews: MockReview[] = [
  {
    id: 1,
    name: "phamthao_tech",
    avatar: "https://i.pravatar.cc/80?img=47",
    locationTime: "Ha Noi • 2 gio truoc",
    rating: 5,
    content:
      "Hang dung mo ta, may dep va pin dung nhu bai dang. Ban giao hang rat nhiet tinh.",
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
    content:
      "Dong goi can than, test may on. Gia hop ly so voi tinh trang thuc te.",
  },
  {
    id: 3,
    name: "linhnguyen.review",
    avatar: "https://i.pravatar.cc/80?img=32",
    locationTime: "Da Nang • 3 ngay truoc",
    rating: 5,
    content:
      "Seller uy tin, tra loi nhanh, giao dich vui ve. Se quay lai ung ho tiep.",
    images: [
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=640&q=80",
    ],
  },
];

// ─── Lightbox Dialog ──────────────────────────────────────────────────────────
function LightboxDialog({
  open,
  onOpenChange,
  items,
  initialIndex,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: MediaItem[];
  initialIndex: number;
}) {
  const [current, setCurrent] = useState(initialIndex);

  useEffect(() => {
    if (open) setCurrent(initialIndex);
  }, [open, initialIndex]);

  const prev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setCurrent((i) => (i - 1 + items.length) % items.length);
    },
    [items.length],
  );

  const next = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setCurrent((i) => (i + 1) % items.length);
    },
    [items.length],
  );

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft")
        setCurrent((i) => (i - 1 + items.length) % items.length);
      if (e.key === "ArrowRight") setCurrent((i) => (i + 1) % items.length);
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, items.length, onOpenChange]);

  if (!items.length) return null;
  const item = items[current];
  const isVideo = item.mediaType === "VIDEO";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-none w-[min(800px,calc(100vw-4rem))] gap-0 overflow-hidden border border-zinc-800 bg-zinc-950 p-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex">
          {/* ── Media chính ── */}
          <div
            className="relative flex flex-1 items-center justify-center bg-zinc-950"
            style={{ minHeight: 360, maxHeight: "75vh" }}
          >
            {isVideo ? (
              <video
                key={item.publicUrl}
                src={item.publicUrl}
                controls
                className="max-h-[72vh] max-w-full object-contain"
                poster={item.thumbnailUrl ?? undefined}
              />
            ) : (
              <img
                src={item.publicUrl}
                alt=""
                className="max-h-[72vh] max-w-full object-contain"
              />
            )}

            {/* Nút đóng — overlay góc trên phải */}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="absolute right-2.5 top-2.5 rounded-md border border-zinc-700 bg-zinc-900/80 p-1.5 text-zinc-400 backdrop-blur-sm transition hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="size-3.5" />
            </button>

            {/* Counter — overlay dưới giữa */}
            {items.length > 1 && (
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-zinc-700 bg-black/60 px-3 py-0.5 text-xs text-zinc-500 backdrop-blur-sm">
                {current + 1} / {items.length}
              </span>
            )}

            {/* Prev / Next */}
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-zinc-900/80 p-2 text-zinc-300 backdrop-blur-sm transition hover:bg-zinc-800 hover:text-zinc-100"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-zinc-900/80 p-2 text-zinc-300 backdrop-blur-sm transition hover:bg-zinc-800 hover:text-zinc-100"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          {/* ── Thumbnail dọc bên phải ── */}
          {items.length > 1 && (
            <div className="flex w-[76px] shrink-0 flex-col gap-1.5 overflow-y-auto border-l border-zinc-800 bg-zinc-950 p-2">
              {items.map((it, idx) => {
                const thumb =
                  it.mediaType === "VIDEO" ? it.thumbnailUrl : it.publicUrl;
                return (
                  <button
                    key={it.imageId}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrent(idx);
                    }}
                    className={[
                      "relative aspect-square w-full shrink-0 overflow-hidden rounded-md border-2 transition",
                      idx === current
                        ? "border-zinc-100"
                        : "border-zinc-800 opacity-50 hover:opacity-90",
                    ].join(" ")}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-zinc-800">
                        <ImageIcon className="size-3.5 text-zinc-500" />
                      </div>
                    )}
                    {it.mediaType === "VIDEO" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <Play className="size-2.5 fill-white text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
// ─── Media Grid ───────────────────────────────────────────────────────────────

function MediaGrid({
  items,
  onClickItem,
}: {
  items: MediaItem[];
  onClickItem: (index: number, e: MouseEvent) => void;
}) {
  const count = items.length;

  const getThumb = (item: MediaItem) =>
    item.mediaType === "VIDEO" ? (item.thumbnailUrl ?? null) : item.publicUrl;

  const Cell = ({
    item,
    index,
    className,
    extra,
  }: {
    item: MediaItem;
    index: number;
    className?: string;
    extra?: React.ReactNode;
  }) => {
    const thumb = getThumb(item);
    return (
      <div
        className={[
          "relative overflow-hidden rounded-xl cursor-pointer group",
          className,
        ].join(" ")}
        onClick={(e) => onClickItem(index, e)}
      >
        {thumb ? (
          <img
            src={thumb}
            alt=""
            className="size-full object-cover transition duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-zinc-900">
            <div className="rounded-xl bg-zinc-800 p-4">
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
    );
  };

  if (count === 0) {
    return (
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
    );
  }

  if (count === 1) {
    return (
      <div className="mb-4 h-[360px] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        <Cell item={items[0]} index={0} className="h-full w-full" />
      </div>
    );
  }

  if (count === 2) {
    return (
      <div className="mb-4 grid h-[360px] grid-cols-2 gap-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-2">
        <Cell item={items[0]} index={0} className="h-full" />
        <Cell item={items[1]} index={1} className="h-full" />
      </div>
    );
  }

  if (count === 3) {
    return (
      <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        <Cell
          item={items[0]}
          index={0}
          className="h-full rounded-none rounded-l-xl"
        />
        <div className="grid grid-rows-2 gap-2 p-2">
          <Cell item={items[1]} index={1} className="h-full" />
          <Cell item={items[2]} index={2} className="h-full" />
        </div>
      </div>
    );
  }

  const remaining = count - 3;
  return (
    <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
      <Cell
        item={items[0]}
        index={0}
        className="h-full rounded-none rounded-l-xl"
      />
      <div className="grid grid-rows-2 gap-2 p-2">
        <Cell item={items[1]} index={1} className="h-full" />
        <Cell
          item={items[2]}
          index={2}
          className="h-full"
          extra={
            remaining > 0 ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xl font-bold text-white">
                +{remaining}
              </div>
            ) : null
          }
        />
      </div>
    </div>
  );
}

export function PostCard({
  post,
  onReactionChange,
}: {
  post: Post;
  onReactionChange?: (postId: number, newReaction: ReactionType | null) => void;
}) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state: any) => state.auth);

  // Review dialog
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [activeReviewTab, setActiveReviewTab] = useState<"write" | "view">(
    "write",
  );
  const [selectedRating, setSelectedRating] = useState(0);

  // Share dialog
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);

  // Reaction
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [userReaction, setUserReaction] = useState<ReactionType | null>(
    (post.currentUserReaction as ReactionType) ?? null,
  );
  const [reactionCount, setReactionCount] = useState(post.likes ?? 0);
  const [topReactionEmoji, setTopReactionEmoji] = useState<string | null>(
    post.topReaction ? reactionOptions.find(r => r.id === post.topReaction)?.emoji ?? null : null,
  );
  const [isReacting, setIsReacting] = useState(false);

  // Lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Cast post.images to our internal type (API shape)
  const mediaItems: MediaItem[] = (post.images ?? []) as unknown as MediaItem[];

  // Initialize reaction from post prop (API provides currentUserReaction)
  useEffect(() => {
    if (post.currentUserReaction) {
      setUserReaction(post.currentUserReaction as ReactionType);
    }
    // Set top reaction emoji from props
    if (post.topReaction) {
      const emoji = reactionOptions.find(r => r.id === post.topReaction)?.emoji;
      setTopReactionEmoji(emoji ?? null);
    }
  }, [post.currentUserReaction, post.topReaction]);

  // Fetch reaction data on mount only if currentUserReaction is not provided
  useEffect(() => {
    // Skip fetch if we already have currentUserReaction from API
    if (post.currentUserReaction) return;

    const fetchReaction = async () => {
      try {
        const res = await getPostReaction(post.id);
        if (res.success && res.data) {
          setReactionCount(res.data.totalReactions ?? 0);
          if (res.data.userReactionType) {
            setUserReaction(res.data.userReactionType);
          }
        }
      } catch (error) {
        // Silently fail - use initial state
      }
    };
    fetchReaction();
  }, [post.id, post.currentUserReaction]);

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleNavigateToDetail = () => navigate(`/post/${post.id}`);

  const stopBubbling = (e: MouseEvent) => e.stopPropagation();

  const handleOpenReviewDialog = (e: MouseEvent) => {
    stopBubbling(e);
    setActiveReviewTab("write");
    setIsReviewDialogOpen(true);
  };

  const handleOpenComments = (e: MouseEvent) => {
    stopBubbling(e);
    navigate(`/post/${post.id}#comments`, {
      state: { focusCommentInput: true },
    });
  };

  const handleOpenShareDialog = (e: MouseEvent) => {
    stopBubbling(e);
    setIsShareDialogOpen(true);
  };

  const handleConfirmShare = (e: MouseEvent) => {
    stopBubbling(e);
    setIsShareDialogOpen(false);
  };

  const handleSelectReaction = async (
    e: MouseEvent,
    reactionType: ReactionType,
  ) => {
    stopBubbling(e);

    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để thả cảm xúc");
      return;
    }

    if (isReacting) return;
    setIsReacting(true);
    setShowReactionPicker(false);

    try {
      if (userReaction === null) {
        // Add new reaction
        const res = await addReaction(post.id, reactionType);

        if (res.success) {
          const newReaction = reactionType;
          setUserReaction(newReaction);
          setReactionCount(res.data.totalReactions);
          // Update top reaction emoji
          setTopReactionEmoji(reactionOptions.find(r => r.id === newReaction)?.emoji ?? null);
          onReactionChange?.(post.id, newReaction);
        }
      } else if (userReaction === reactionType) {
        // Remove reaction (toggle off)
        console.log("[PostCard] Removing reaction");
        const res = await deleteReaction(post.id);
        console.log("[PostCard] Remove reaction response:", res);
        if (res.success) {
          setUserReaction(null);
          setReactionCount((prev) => Math.max(0, prev - 1));
          // Fetch updated top reaction
          const reportRes = await getPostReaction(post.id);
          if (reportRes.success && reportRes.data) {
            if (reportRes.data.userReactionType) {
              setTopReactionEmoji(reactionOptions.find(r => r.id === reportRes.data.userReactionType)?.emoji ?? null);
            } else {
              setTopReactionEmoji(null);
            }
          }
          onReactionChange?.(post.id, null);
        }
      } else {
        // Update to different reaction
        console.log("[PostCard] Updating reaction from", userReaction, "to", reactionType);
        const res = await updateReaction(post.id, reactionType);
        console.log("[PostCard] Update reaction response:", res);
        if (res.success) {
          const newReaction = reactionType;
          setUserReaction(newReaction);
          setReactionCount(res.data.totalReactions);
          setTopReactionEmoji(reactionOptions.find(r => r.id === newReaction)?.emoji ?? null);
          onReactionChange?.(post.id, newReaction);
        }
      }
    } catch (error) {
      toast.error("Không thể thực hiện thao tác. Vui lòng thử lại");
    } finally {
      setIsReacting(false);
    }
  };

  const handleClickMediaItem = (index: number, e: MouseEvent) => {
    e.stopPropagation();
    setLightboxIndex(index);
    setLightboxOpen(true);
  };
  const listingStatus = post.listingStatus ?? "active";
  const listingLabel =
    listingStatus === "sold"
      ? "Đã bán"
      : listingStatus === "hidden"
        ? "Đã ẩn"
        : "Đang bán";
  const listingButtonClass =
    listingStatus === "sold"
      ? "border-zinc-600 bg-zinc-800/80 text-zinc-300"
      : listingStatus === "hidden"
        ? "border-amber-700/60 bg-amber-950/40 text-amber-200"
        : "border-zinc-700 bg-zinc-950 text-zinc-100 hover:bg-zinc-800";

  return (
    <>
      <article
        className="w-full cursor-pointer rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.8)] transition-colors hover:border-zinc-700"
        onClick={handleNavigateToDetail}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleNavigateToDetail();
          }
        }}
      >
        {/* Header */}
        <header className="mb-3 flex items-center gap-3">
          <Avatar className="size-8 border border-zinc-700/80">
            {post.avatarSrc ? (
              <AvatarImage src={post.avatarSrc} alt={post.author} />
            ) : null}
            <AvatarFallback>{post.avatarFallback}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-100">
              {post.community}
            </p>
            <p className="text-xs text-zinc-400">Hà Nội • {post.time}</p>
          </div>
          <Button
            variant="outline"
            className={[
              "ml-auto rounded-full px-4 text-xs",
              listingButtonClass,
            ].join(" ")}
            onClick={stopBubbling}
          >
            {listingLabel}
          </Button>
        </header>

        {/* Title */}
        <h2 className="mb-3 text-[22px] leading-[1.35] font-semibold text-zinc-50">
          {post.title}
        </h2>

        {/* Dynamic media grid */}
        <MediaGrid items={mediaItems} onClickItem={handleClickMediaItem} />

        {/* Price */}
        <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-2xl font-semibold text-emerald-400">
            {post.price}
          </span>
          <span className="text-sm text-zinc-500 line-through">
            {post.oldPrice}
          </span>
          {post.conditionBadges.map((badge) => (
            <span
              key={badge}
              className="rounded-full bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-300"
            >
              {badge}
            </span>
          ))}
        </div>

        <p className="mb-2 text-sm leading-relaxed text-zinc-200">
          {post.description}
        </p>
        <p className="mb-4 text-xs text-zinc-400">Địa điểm: {post.location}</p>

        {/* Tags */}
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

        {/* Action buttons */}
        <footer className="flex flex-wrap items-center gap-2">
          {/* Reaction picker */}
          <div className="relative">
            {showReactionPicker && (
              <div className="absolute bottom-[calc(100%+8px)] left-0 z-20 flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 p-1.5 shadow-xl">
                {reactionOptions.map((reaction) => (
                  <button
                    key={reaction.id}
                    type="button"
                    title={reaction.label}
                    onClick={(e) => handleSelectReaction(e, reaction.id)}
                    className="grid size-8 place-items-center rounded-full text-lg transition hover:bg-zinc-800"
                  >
                    {reaction.emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reaction button */}
          <button
            type="button"
            onClick={(e) => {
              stopBubbling(e);
              setShowReactionPicker((p) => !p);
            }}
            className={[
              "group relative inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all duration-150",
              userReaction
                ? "border-blue-500/40 bg-blue-500/10 text-blue-300 shadow-sm shadow-blue-900/30"
                : "border-zinc-700/60 bg-zinc-900 text-zinc-400 hover:border-blue-600/40 hover:bg-blue-500/10 hover:text-blue-300",
            ].join(" ")}
          >
            {userReaction ? (
              <span className="text-sm leading-none">
                {reactionOptions.find((r) => r.id === userReaction)?.emoji}
              </span>
            ) : topReactionEmoji ? (
              <span className="text-sm leading-none">{topReactionEmoji}</span>
            ) : (
              <ThumbsUp className="size-3.5 text-zinc-500 transition-transform duration-150 group-hover:scale-110 group-hover:text-blue-400" />
            )}
            <span className="tabular-nums text-[11px]">{reactionCount} cảm xúc</span>
          </button>

          {/* Comment button */}
          <button
            type="button"
            onClick={handleOpenComments}
            className="group inline-flex h-9 items-center gap-2 rounded-full border border-zinc-700/60 bg-zinc-900 px-4 text-sm font-medium text-zinc-400 transition-all duration-150 hover:border-blue-600/40 hover:bg-blue-500/10 hover:text-blue-300"
          >
            <MessageCircle className="size-3.5 text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-blue-400" />
            <span className="tabular-nums">{post.comments}</span>
            <span className="hidden text-[11px] text-zinc-600 group-hover:text-blue-400/60 sm:inline">
              bình luận
            </span>
          </button>

          {/* Share button */}
          <button
            type="button"
            onClick={handleOpenShareDialog}
            className="group inline-flex h-9 items-center gap-2 rounded-full border border-zinc-700/60 bg-zinc-900 px-4 text-sm font-medium text-zinc-400 transition-all duration-150 hover:border-blue-600/40 hover:bg-blue-500/10 hover:text-blue-300"
          >
            <Share2 className="size-3.5 text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-blue-400" />
            <span className="hidden sm:inline text-[11px]">Chia sẻ</span>
          </button>

          {/* Trust review button */}
          <button
            type="button"
            onClick={handleOpenReviewDialog}
            className="group inline-flex h-9 items-center gap-2 rounded-full border border-zinc-700/60 bg-zinc-900 px-4 text-sm font-medium text-zinc-400 transition-all duration-150 hover:border-blue-600/40 hover:bg-blue-500/10 hover:text-blue-300"
          >
            <ShieldCheck className="size-3.5 text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-blue-400" />
            <span className=" text-[11px] hidden sm:inline">Đánh giá & uy tín</span>
          </button>
        </footer>

        {/* ── Review Dialog ─────────────────────────────────────────────── */}
        <Dialog
          open={isReviewDialogOpen}
          onOpenChange={(open) => {
            setIsReviewDialogOpen(open);
            if (open) setActiveReviewTab("write");
          }}
        >
          <DialogContent
            showCloseButton={false}
            className="max-w-[820px] gap-0 overflow-hidden border border-zinc-700 bg-zinc-900 p-0 text-zinc-100 sm:max-w-[820px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-zinc-800 p-4">
              <div className="flex items-center gap-3">
                <Avatar className="size-10 border border-zinc-700">
                  <AvatarImage
                    src="https://i.pravatar.cc/100?img=15"
                    alt={post.author}
                  />
                  <AvatarFallback>TN</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-zinc-100">
                    minhhoang.dev
                  </p>
                  <p className="text-xs text-zinc-400">
                    Đánh giá & uy tín người bán
                  </p>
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
                  <p className="mb-2 text-sm font-medium text-zinc-100">
                    Bạn đánh giá người bán này thế nào?
                  </p>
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
                            selectedRating >= value
                              ? "fill-amber-300 text-amber-300"
                              : "text-zinc-500",
                          ].join(" ")}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-sm font-medium text-zinc-100">
                    Nhận xét nhanh
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Giao dịch nhanh",
                      "Hàng đúng mô tả",
                      "Nhiệt tình",
                      "Giá hợp lý",
                      "Uy tín cao",
                    ].map((item) => (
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
                  <p className="mb-2 text-sm font-medium text-zinc-100">
                    Nhận xét chi tiết
                  </p>
                  <Textarea
                    placeholder="Chia sẻ trải nghiệm của bạn với người bán này..."
                    className="min-h-28 resize-none border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
                  />
                  <p className="mt-1 text-right text-[11px] text-zinc-500">
                    0/500
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-zinc-800 pt-4">
                  <Button
                    variant="outline"
                    className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                    onClick={() => setIsReviewDialogOpen(false)}
                  >
                    Huỷ
                  </Button>
                  <Button className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300">
                    Gửi đánh giá
                  </Button>
                </div>
              </div>
            ) : (
              <div className="max-h-[440px] space-y-3 overflow-y-auto p-4">
                {mockSellerReviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3"
                  >
                    <div className="mb-2 flex items-start gap-2.5">
                      <Avatar className="size-8 border border-zinc-700">
                        <AvatarImage src={review.avatar} alt={review.name} />
                        <AvatarFallback>
                          {review.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-zinc-100">
                          {review.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {review.locationTime}
                        </p>
                      </div>
                    </div>
                    <div className="mb-2 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star
                          key={value}
                          className={[
                            "size-4",
                            review.rating >= value
                              ? "fill-amber-300 text-amber-300"
                              : "text-zinc-600",
                          ].join(" ")}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-6 text-zinc-200">
                      {review.content}
                    </p>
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

        {/* ── Share Dialog ──────────────────────────────────────────────── */}
        <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
          <DialogContent
            className="max-w-md border border-zinc-700 bg-zinc-900 text-zinc-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-3">
              <p className="text-lg font-semibold text-zinc-50">
                Xác nhận chia sẻ bài viết
              </p>
              <p className="text-sm text-zinc-400">
                Bạn có muốn chia sẻ bài{" "}
                <span className="font-medium text-zinc-200">{post.title}</span>{" "}
                không?
              </p>
              <div className="rounded-xl border border-zinc-700 bg-zinc-950/70 p-3">
                <p className="text-xs text-zinc-500">Link bài viết</p>
                <p className="truncate text-sm text-zinc-200">{`${window.location.origin}/post/${post.id}`}</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                  onClick={(e) => {
                    stopBubbling(e);
                    setIsShareDialogOpen(false);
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

      {/* ── Lightbox (outside article to avoid click-through to detail) ── */}
      <LightboxDialog
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        items={mediaItems}
        initialIndex={lightboxIndex}
      />
    </>
  );
}
