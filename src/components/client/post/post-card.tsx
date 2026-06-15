import {
  Eye,
  EyeOff,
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
  AlertCircle,
  AlertTriangle,
  MessageSquareWarning,
} from "lucide-react";
import { useState, type MouseEvent, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Post } from "@/components/client/post/types";
import type { AuthorInfo } from "@/api/post/postAPI";
import {
  addReaction,
  updateReaction,
  deleteReaction,
  getPostReaction,
  type ReactionType,
} from "@/api/reaction/reactionAPI";
import { toast } from "sonner";
import { useAppSelector } from "@/store/index";
import { saveAuthRedirect } from "@/utils/auth/auth-redirect";
import {
  getMyCollections,
  addPostCollection,
  type PostCollectionResponse,
} from "@/api/post-collection/postCollectionAPI";
import { savePost } from "@/api/save-post/savePostAPI";
import {
  createPostReview,
  getPostReviews,
  getPostReviewStats,
  type PostReviewResponse,
  type PostReviewStats,
} from "@/api/post-review/postReviewAPI";
import {
  createReport,
  checkUserReported,
  REPORT_REASONS,
  getPostViolationReports,
  type ReportReason,
  type PostViolationReport,
} from "@/api/report/reportAPI";
import {
  createAppeal,
  checkUserAppealed,
  type AppealResponse,
} from "@/api/appeal/appealAPI";

type ReactionOption = {
  id: ReactionType;
  emoji: string;
  label: string;
};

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

const reactionOptions: ReactionOption[] = [
  { id: "LIKE", emoji: "👍", label: "Thích" },
  { id: "LOVE", emoji: "❤️", label: "Yêu thích" },
  { id: "HAHA", emoji: "😂", label: "Haha" },
  { id: "WOW", emoji: "😮", label: "Wow" },
  { id: "SAD", emoji: "😢", label: "Buồn" },
  { id: "ANGRY", emoji: "😡", label: "Giận" },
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
        className="sm:max-w-none w-[min(800px,calc(100vw-4rem))] gap-0 overflow-hidden border border-zinc-200 bg-white p-0 dark:border-zinc-800 dark:bg-zinc-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex">
          {/* ── Media chính ── */}
          <div
            className="relative flex flex-1 items-center justify-center bg-zinc-100 dark:bg-zinc-950"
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
              className="absolute right-2.5 top-2.5 rounded-md border border-zinc-300 bg-white/80 p-1.5 text-zinc-600 backdrop-blur-sm transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <X className="size-3.5" />
            </button>

            {/* Counter — overlay dưới giữa */}
            {items.length > 1 && (
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-zinc-300 bg-white/80 px-3 py-0.5 text-xs text-zinc-600 backdrop-blur-sm dark:border-zinc-700 dark:bg-black/60 dark:text-zinc-500">
                {current + 1} / {items.length}
              </span>
            )}

            {/* Prev / Next */}
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-300 bg-white/80 p-2 text-zinc-700 backdrop-blur-sm transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-300 bg-white/80 p-2 text-zinc-700 backdrop-blur-sm transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          {/* ── Thumbnail dọc bên phải ── */}
          {items.length > 1 && (
            <div className="flex w-[76px] shrink-0 flex-col gap-1.5 overflow-y-auto border-l border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-950">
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
                        ? "border-zinc-400 dark:border-zinc-100"
                        : "border-zinc-300 opacity-50 hover:opacity-90 dark:border-zinc-800",
                    ].join(" ")}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center bg-zinc-200 dark:bg-zinc-800">
                        <ImageIcon className="size-3.5 text-zinc-500 dark:text-zinc-500" />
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

function SavePostDialog({
  open,
  onOpenChange,
  postId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  postId: number;
}) {
  const [step, setStep] = useState<"confirm" | "select">("confirm");
  const [collections, setCollections] = useState<PostCollectionResponse[]>([]);
  const [loadingCollections, setLoadingCollections] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Thêm mới bộ sưu tập
  const [showAddNew, setShowAddNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [addingNew, setAddingNew] = useState(false);

  // Reset khi đóng
  useEffect(() => {
    if (!open) {
      setStep("confirm");
      setSelectedId(null);
      setShowAddNew(false);
      setNewName("");
    }
  }, [open]);

  // Load collections khi chuyển sang bước "select"
  useEffect(() => {
    if (step !== "select") return;
    const load = async () => {
      setLoadingCollections(true);
      try {
        const res = await getMyCollections();
        if (res.success) setCollections(res.data);
      } catch {
        toast.error("Không thể tải danh sách bộ sưu tập");
      } finally {
        setLoadingCollections(false);
      }
    };
    load();
  }, [step]);

  const handleCreateNew = async () => {
    if (!newName.trim()) return;
    setAddingNew(true);
    try {
      const res = await addPostCollection({ name: newName.trim() });
      if (res.success) {
        setCollections((prev) => [...prev, res.data]);
        setSelectedId(res.data.collectionId);
        setShowAddNew(false);
        setNewName("");
        toast.success("Đã tạo bộ sưu tập mới");
      } else {
        toast.error(res.message || "Không thể tạo bộ sưu tập");
      }
    } catch {
      toast.error("Lỗi khi tạo bộ sưu tập");
    } finally {
      setAddingNew(false);
    }
  };

  const handleSave = async () => {
    if (!selectedId) {
      toast.error("Vui lòng chọn bộ sưu tập");
      return;
    }
    setSaving(true);
    try {
      const res = await savePost(postId, selectedId);
      if (res.success) {
        toast.success("Đã lưu bài viết vào bộ sưu tập!");
        onOpenChange(false);
      } else {
        toast.error(res.message || "Không thể lưu bài viết");
      }
    } catch {
      toast.error("Không thể lưu bài viết. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 sm:max-w-sm"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {step === "confirm" ? (
          <>
            <DialogTitle className="text-zinc-900 dark:text-zinc-50">
              Lưu bài viết?
            </DialogTitle>
            <DialogDescription className="text-zinc-600 dark:text-zinc-400">
              Bạn có muốn lưu bài viết này vào bộ sưu tập của mình không?
            </DialogDescription>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Huỷ
              </Button>
              <Button
                className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
                onClick={() => setStep("select")}
              >
                Tiếp tục
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogTitle className="text-zinc-900 dark:text-zinc-50">
              Chọn bộ sưu tập
            </DialogTitle>
            <DialogDescription className="text-zinc-600 dark:text-zinc-400">
              Chọn hoặc tạo mới bộ sưu tập để lưu bài viết vào.
            </DialogDescription>

            {/* Dropdown / list bộ sưu tập */}
            <div className="mt-1 max-h-56 space-y-1.5 overflow-y-auto pr-1">
              {loadingCollections ? (
                <div className="flex items-center justify-center py-8 text-sm text-zinc-600 dark:text-zinc-500">
                  Đang tải...
                </div>
              ) : collections.length === 0 ? (
                <p className="py-4 text-center text-sm text-zinc-600 dark:text-zinc-500">
                  Chưa có bộ sưu tập nào.
                </p>
              ) : (
                collections.map((col) => (
                  <button
                    key={col.collectionId}
                    type="button"
                    onClick={() => setSelectedId(col.collectionId)}
                    className={[
                      "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition",
                      selectedId === col.collectionId
                        ? "border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                        : "border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800",
                    ].join(" ")}
                  >
                    <span className="flex-1 truncate font-medium">
                      {col.name}
                    </span>
                    {col.isDefault && (
                      <span className="shrink-0 rounded-full border border-zinc-300 dark:border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-600 dark:text-zinc-500">
                        Mặc định
                      </span>
                    )}
                    {selectedId === col.collectionId && (
                      <span className="shrink-0 text-emerald-400">✓</span>
                    )}
                  </button>
                ))
              )}
            </div>

            {/* Thêm mới */}
            {showAddNew ? (
              <div className="mt-2 flex gap-2">
                <input
                  autoFocus
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Enter") handleCreateNew();
                    if (e.key === "Escape") setShowAddNew(false);
                  }}
                  placeholder="Tên bộ sưu tập..."
                  className="flex-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
                />
                <Button
                  size="sm"
                  disabled={addingNew || !newName.trim()}
                  onClick={handleCreateNew}
                  className="bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                >
                  {addingNew ? "..." : "Tạo"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:bg-zinc-800"
                  onClick={() => {
                    setShowAddNew(false);
                    setNewName("");
                  }}
                >
                  Huỷ
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddNew(true)}
                className="mt-1 flex w-full items-center gap-2 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 px-3 py-2.5 text-sm text-zinc-600 dark:text-zinc-400 transition hover:border-zinc-400 dark:hover:border-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              >
                <span className="text-lg leading-none">+</span>
                Tạo bộ sưu tập mới
              </button>
            )}

            <div className="mt-2 flex justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-3">
              <Button
                variant="outline"
                className="border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:bg-zinc-800"
                onClick={() => setStep("confirm")}
              >
                Quay lại
              </Button>
              <Button
                disabled={!selectedId || saving}
                className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
                onClick={handleSave}
              >
                {saving ? "Đang lưu..." : "Lưu bài viết"}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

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
          "relative overflow-hidden cursor-pointer group",
          className,
        ].join(" ")}
        onClick={(e) => onClickItem(index, e)}
      >
        {thumb ? (
          <img
            src={thumb}
            alt=""
            className="absolute inset-0 w-full h-full object-cover transition duration-200 group-hover:scale-[1.03]"
          />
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
    );
  };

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
    );
  }

  if (count === 1) {
    return (
      <div className="mb-4 w-full aspect-[21/9] overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <Cell item={items[0]} index={0} className="h-full" />
      </div>
    );
  }
  if (count === 2) {
    return (
      <div className="mb-4 grid aspect-[21/9] grid-cols-2 gap-2 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
        <Cell item={items[0]} index={0} className="relative rounded-l-xl" />
        <Cell item={items[1]} index={1} className="relative rounded-r-xl" />
      </div>
    );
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
    );
  }

  const remaining = count - 3;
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
  );
}

export function PostCard({
  post,
  onReactionChange,
  showRejectedUI = false,
  onEdit,
  hidden_button_mat,
}: {
  post: Post;
  onReactionChange?: (postId: number, newReaction: ReactionType | null) => void;
  showRejectedUI?: boolean;
  onEdit?: (postId: number) => void;
  hidden_button_mat?: boolean;
}) {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector((state: any) => state.auth);

  const currentUserId = user?.userId;
  const postAuthorId =
    (post as any).authorInfo?.userId ?? (post as any).author?.userId;
  const canShowReviewButton =
    postAuthorId && currentUserId && currentUserId !== postAuthorId;

  // Review dialog
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [activeReviewTab, setActiveReviewTab] = useState<"write" | "view">(
    "write",
  );
  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviews, setReviews] = useState<PostReviewResponse[]>([]);
  const [reviewStats, setReviewStats] = useState<PostReviewStats | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const [selectedReportReason, setSelectedReportReason] =
    useState<ReportReason>("SPAM");
  const [reportDescription, setReportDescription] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [userHasReported, setUserHasReported] = useState(false);
  const [checkingReport, setCheckingReport] = useState(false);

  // Check if user already reported this post
  useEffect(() => {
    if (!post.id || !isAuthenticated) {
      setUserHasReported(false);
      return;
    }

    const checkReportStatus = async () => {
      setCheckingReport(true);
      try {
        const reported = await checkUserReported(post.id);
        setUserHasReported(reported);
      } catch (error) {
        console.error("Failed to check report status:", error);
        setUserHasReported(false);
      } finally {
        setCheckingReport(false);
      }
    };

    checkReportStatus();
  }, [post.id, isAuthenticated]);

  const [showViolationInfo, setShowViolationInfo] = useState(false);
  const [violationReports, setViolationReports] = useState<
    PostViolationReport[]
  >([]);
  const [loadingViolationReports, setLoadingViolationReports] = useState(false);
  const [showAppealDialog, setShowAppealDialog] = useState(false);
  const [appealReason, setAppealReason] = useState("");
  const [submittingAppeal, setSubmittingAppeal] = useState(false);
  const [userHasAppealed, setUserHasAppealed] = useState(false);
  const [checkingAppeal, setCheckingAppeal] = useState(false);

  useEffect(() => {
    if (!post.id || !isAuthenticated || post.apiStatus !== "VIOLATION") {
      setUserHasAppealed(false);
      return;
    }

    const checkAppealStatus = async () => {
      setCheckingAppeal(true);
      try {
        const hasAppealed = await checkUserAppealed(post.id);
        setUserHasAppealed(hasAppealed);
      } catch (error) {
        console.error("Failed to check appeal status:", error);
      } finally {
        setCheckingAppeal(false);
      }
    };

    checkAppealStatus();
  }, [post.id, isAuthenticated, post.apiStatus]);

  // Share dialog
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);

  // Save post dialog
  const [isSavePostDialogOpen, setIsSavePostDialogOpen] = useState(false);

  // Reaction
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [userReaction, setUserReaction] = useState<ReactionType | null>(
    (post.currentUserReaction as ReactionType) ?? null,
  );
  const [reactionCount, setReactionCount] = useState(post.likes ?? 0);
  const [topReactionEmoji, setTopReactionEmoji] = useState<string | null>(
    post.topReaction
      ? (reactionOptions.find((r) => r.id === post.topReaction)?.emoji ?? null)
      : null,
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
      const emoji = reactionOptions.find(
        (r) => r.id === post.topReaction,
      )?.emoji;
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

  const handleOpenReportDialog = (e: MouseEvent) => {
    stopBubbling(e);
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để báo cáo bài viết");
      saveAuthRedirect({ type: "navigate", path: `/post/${post.id}` });
      navigate("/sign-in");
      return;
    }

    if (!canShowReviewButton || post.apiStatus !== "APPROVED") {
      toast.error("Bạn không thể báo cáo bài viết này");
      return;
    }

    setSelectedReportReason("SPAM");
    setReportDescription("");
    setIsReportDialogOpen(true);
  };

  // Fetch reviews when dialog opens
  useEffect(() => {
    if (!isReviewDialogOpen) return;

    const fetchReviews = async () => {
      setReviewLoading(true);
      try {
        const [reviewsRes, statsRes] = await Promise.all([
          getPostReviews(post.id, 1, 20),
          getPostReviewStats(post.id).catch(() => null),
        ]);
        setReviews(reviewsRes.data);
        setReviewStats(statsRes);
      } catch (error) {
        console.error("Failed to fetch reviews:", error);
      } finally {
        setReviewLoading(false);
      }
    };

    fetchReviews();
  }, [isReviewDialogOpen, post.id]);

  // Submit review
  const handleSubmitReview = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để đánh giá");
      saveAuthRedirect({ type: "navigate", path: `/post/${post.id}` });
      navigate("/sign-in");
      return;
    }
    if (selectedRating === 0) {
      toast.error("Vui lòng chọn số sao đánh giá");
      return;
    }

    setReviewSubmitting(true);
    try {
      await createPostReview(post.id, {
        rating: selectedRating,
        comment: reviewComment,
      });
      toast.success("Đánh giá thành công!");
      setSelectedRating(0);
      setReviewComment("");
      setActiveReviewTab("view");
      // Refresh reviews
      const reviewsRes = await getPostReviews(post.id, 1, 20);
      setReviews(reviewsRes.data);
      const statsRes = await getPostReviewStats(post.id).catch(() => null);
      setReviewStats(statsRes);
    } catch (error: any) {
      toast.error(error?.message || "Gửi đánh giá thất bại");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleSubmitReport = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để báo cáo bài viết");
      saveAuthRedirect({ type: "navigate", path: `/post/${post.id}` });
      navigate("/sign-in");
      return;
    }

    setReportSubmitting(true);
    try {
      await createReport(
        post.id,
        selectedReportReason,
        reportDescription.trim() || undefined,
      );
      toast.success(
        "Đã gửi báo cáo. Quản trị viên sẽ xem xét sớm nhất có thể.",
      );
      setIsReportDialogOpen(false);
      setReportDescription("");
      setSelectedReportReason("SPAM");
      setUserHasReported(true);
    } catch (error: any) {
      toast.error(error?.message || "Gửi báo cáo thất bại");
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleOpenComments = (e: MouseEvent) => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để bình luận");
      saveAuthRedirect({ type: "navigate", path: `/post/${post.id}#comments` });
      navigate("/sign-in");
      return;
    }
    stopBubbling(e);
    navigate(`/post/${post.id}#comments`, {
      state: { focusCommentInput: true },
    });
  };

  const handleOpenShareDialog = (e: MouseEvent) => {
    stopBubbling(e);
    setIsShareDialogOpen(true);
  };

  const handleSelectReaction = async (
    e: MouseEvent,
    reactionType: ReactionType,
  ) => {
    stopBubbling(e);

    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để thả cảm xúc");
      saveAuthRedirect({ type: "navigate", path: `/post/${post.id}` });
      navigate("/sign-in");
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
          setReactionCount(res.data?.totalReactions ?? reactionCount + 1);
          // Update top reaction emoji
          setTopReactionEmoji(
            reactionOptions.find((r) => r.id === newReaction)?.emoji ?? null,
          );
          onReactionChange?.(post.id, newReaction);
        }
      } else if (userReaction === reactionType) {
        console.log("[PostCard] Removing reaction");
        const res = await deleteReaction(post.id);
        console.log("[PostCard] Remove reaction response:", res);
        if (res.success) {
          setUserReaction(null);
          setReactionCount((prev) => Math.max(0, prev - 1));
          const reportRes = await getPostReaction(post.id);
          if (reportRes.success && reportRes.data) {
            if (reportRes.data.userReactionType) {
              setTopReactionEmoji(
                reactionOptions.find(
                  (r) => r.id === reportRes.data.userReactionType,
                )?.emoji ?? null,
              );
            } else {
              setTopReactionEmoji(null);
            }
          }
          onReactionChange?.(post.id, null);
        }
      } else {
        // Update to different reaction
        console.log(
          "[PostCard] Updating reaction from",
          userReaction,
          "to",
          reactionType,
        );
        const res = await updateReaction(post.id, reactionType);
        console.log("[PostCard] Update reaction response:", res);
        if (res.success) {
          const newReaction = reactionType;
          setUserReaction(newReaction);
          setReactionCount(res.data?.totalReactions ?? reactionCount);
          setTopReactionEmoji(
            reactionOptions.find((r) => r.id === newReaction)?.emoji ?? null,
          );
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
      ? "border-zinc-300 dark:border-zinc-600 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
      : listingStatus === "hidden"
        ? "border-amber-700/60 bg-amber-950/40 text-amber-200"
        : "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800";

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
        bg: "bg-zinc-200 dark:bg-zinc-700",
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
      } catch { }
    };

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 sm:max-w-md">
          <DialogTitle className="text-center text-zinc-900 dark:text-zinc-50">
            {title}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Chọn cách chia sẻ
          </DialogDescription>

          <div className="mt-2 flex items-start gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-300 dark:[&::-webkit-scrollbar-thumb]:bg-zinc-700">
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
                <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                  {app.name}
                </span>
              </button>
            ))}
          </div>

          <div className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />

          <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 p-3">
            <p className="min-w-0 flex-1 truncate text-sm text-zinc-700 dark:text-zinc-300">
              {shareUrl}
            </p>
            <button
              type="button"
              onClick={handleCopy}
              className={[
                "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-600",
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
    <>
      <article
        className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.8)] transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
        role="article"
      >
        {/* Header */}
        <header className="mb-3 flex items-center gap-3">
          <Avatar
            className="size-8 border border-zinc-200 dark:border-zinc-700 shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              if (post.authorInfo?.userId) {
                navigate(`/user/${post.authorInfo.userId}`);
              }
            }}
          >
            {post.avatarSrc ? (
              <AvatarImage src={post.avatarSrc} alt={post.author} />
            ) : null}
            <AvatarFallback>{post.avatarFallback}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {post.community}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {post.city && `${post.city} • `}
              {post.time}
            </p>
          </div>

          {/* Right actions group */}
          <div className="flex items-center gap-2 shrink-0">
            {showRejectedUI && onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(post.id);
                }}
                className="gap-1.5 border-amber-500/40 text-amber-400 hover:border-amber-400 hover:bg-amber-500/10"
              >
                <span className="text-xs">Chỉnh sửa</span>
              </Button>
            )}

            <TooltipProvider delayDuration={300}>
              <Tooltip>

                <TooltipTrigger asChild>
                  {!hidden_button_mat && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/post/${post.id}`);
                      }}
                      className="rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-2 text-zinc-600 dark:text-zinc-400 transition hover:border-zinc-400 dark:hover:border-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100"
                      aria-label="Xem chi tiết bài đăng"
                    >
                      <Eye className="size-4" />
                    </button>
                  )}
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  className="border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                >
                  <span>Xem chi tiết bài đăng</span>
                </TooltipContent>
              </Tooltip>

              {/* Violation info button */}
              {post.apiStatus === "VIOLATION" && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          setShowViolationInfo(true);
                          // Fetch violation reports
                          setLoadingViolationReports(true);
                          try {
                            const response = await getPostViolationReports(
                              post.id,
                            );
                            if (response.data) {
                              const data =
                                response.data as unknown as PostViolationReport[];
                              setViolationReports(data);
                            }
                          } catch (error) {
                            console.error(
                              "Failed to fetch violation reports:",
                              error,
                            );
                          } finally {
                            setLoadingViolationReports(false);
                          }
                        }}
                        className="rounded-full border border-purple-500/50 bg-purple-500/10 p-2 text-purple-400 transition hover:border-purple-400 hover:bg-purple-500/20"
                        aria-label="Xem thông tin vi phạm"
                      >
                        <AlertTriangle className="size-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      className="border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    >
                      <span>Thông tin vi phạm</span>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}

              {post.apiStatus === "VIOLATION" && isAuthenticated && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        disabled={userHasAppealed || checkingAppeal}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowAppealDialog(true);
                        }}
                        className={cn(
                          "rounded-full border p-2 transition",
                          userHasAppealed
                            ? "border-green-500/50 bg-green-500/10 text-green-400 cursor-not-allowed opacity-50"
                            : "border-blue-500/50 bg-blue-500/10 text-blue-400 hover:border-blue-400 hover:bg-blue-500/20",
                        )}
                        aria-label="Khiếu nại bài viết"
                      >
                        <MessageSquareWarning className="size-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      className="border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    >
                      <span>
                        {userHasAppealed
                          ? "Đã gửi khiếu nại"
                          : "Khiếu nại bài viết"}
                      </span>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </TooltipProvider>
          </div>
        </header>

        {/* Rejected reason banner */}
        {showRejectedUI && post.rejectedReason && (
          <div className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-red-400">
                  Lý do bị từ chối
                </p>
                <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
                  {post.rejectedReason}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Title */}
        <h2 className="mb-3 text-[22px] leading-[1.35] font-semibold text-zinc-900 dark:text-zinc-50">
          {post.title}
        </h2>

        {/* Dynamic media grid */}
        {mediaItems.length > 0 && (
          <MediaGrid items={mediaItems} onClickItem={handleClickMediaItem} />
        )}

        {/* Price */}
        {post.price && (
          <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-2xl font-semibold text-emerald-400">
              {post.price}
            </span>
            {post.oldPrice && (
              <span className="text-sm text-zinc-600 dark:text-zinc-500 line-through">
                {post.oldPrice}
              </span>
            )}
            {post.conditionBadges.map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300"
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        <p className="mb-2 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap">
          {post.description.replace(/\\n/g, "\n")}
        </p>
        <p className="mb-4 text-xs text-zinc-600 dark:text-zinc-400">
          Địa điểm: {post.location}
        </p>

        {/* Tags */}
        <div className="mb-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 text-xs text-zinc-800 dark:text-zinc-200"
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
              <div className="absolute bottom-[calc(100%+8px)] left-0 z-20 flex items-center gap-1 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-1.5 shadow-xl">
                {reactionOptions.map((reaction) => (
                  <button
                    key={reaction.id}
                    type="button"
                    title={reaction.label}
                    onClick={(e) => handleSelectReaction(e, reaction.id)}
                    className="grid size-8 place-items-center rounded-full text-lg transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {reaction.emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={hidden_button_mat ? "hidden " : "flex gap-2"}>
            {/* Reaction button */}
            <button
              type="button"
              onClick={(e) => {
                stopBubbling(e);
                if (!isAuthenticated) {
                  toast.error("Vui lòng đăng nhập để thả cảm xúc");
                  saveAuthRedirect({
                    type: "navigate",
                    path: `/post/${post.id}`,
                  });
                  navigate("/sign-in");
                  return;
                }
                setShowReactionPicker((p) => !p);
              }}
              className={[
                "group relative inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm transition-all duration-150",
                userReaction
                  ? "border-blue-500/40 bg-blue-500/10 font-semibold text-zinc-900 shadow-sm shadow-blue-900/30 dark:border-blue-500/40 dark:bg-blue-500/10 dark:font-semibold dark:text-blue-300 dark:shadow-blue-900/30"
                  : "border-zinc-300 bg-white font-normal text-zinc-900 hover:border-zinc-400 hover:bg-zinc-100 hover:font-bold dark:border-zinc-700 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:font-bold dark:hover:text-zinc-100",
              ].join(" ")}
            >
              {userReaction ? (
                <span className="text-sm leading-none">
                  {reactionOptions.find((r) => r.id === userReaction)?.emoji}
                </span>
              ) : topReactionEmoji ? (
                <span className="text-sm leading-none">{topReactionEmoji}</span>
              ) : (
                <ThumbsUp className="size-3.5 text-zinc-600 dark:text-zinc-500 transition-transform duration-150 group-hover:scale-110 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
              )}
              <span className="tabular-nums text-[11px]">
                {reactionCount} cảm xúc
              </span>
            </button>

            {/* Comment button */}
            <button
              type="button"
              onClick={handleOpenComments}
              className="group inline-flex h-9 items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-sm font-normal text-zinc-900 transition-all duration-150 hover:border-zinc-400 hover:bg-zinc-100 hover:font-bold dark:border-zinc-700 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:font-bold dark:hover:text-zinc-100"
            >
              <MessageCircle className="size-3.5 text-zinc-600 dark:text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
              <span className="tabular-nums">{post.commentCount ?? 0}</span>
              <span className="hidden text-[11px] text-zinc-600 group-hover:text-zinc-900 sm:inline">
                bình luận
              </span>
            </button>

            {/* Share button */}
            <button
              type="button"
              onClick={handleOpenShareDialog}
              className="group inline-flex h-9 items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-sm font-normal text-zinc-900 transition-all duration-150 hover:border-zinc-400 hover:bg-zinc-100 hover:font-bold dark:border-zinc-700 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:font-bold dark:hover:text-zinc-100"
            >
              <Share2 className="size-3.5 text-zinc-600 dark:text-zinc-500 transition-all duration-150 group-hover:scale-110 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
              <span className="hidden sm:inline text-[11px]">Chia sẻ</span>
            </button>

            {/* Report button - only show if not own post */}
            {canShowReviewButton && post.apiStatus === "APPROVED" && (
              <button
                type="button"
                onClick={handleOpenReportDialog}
                disabled={userHasReported || checkingReport}
                className={[
                  "group inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-normal transition-all duration-150",
                  userHasReported
                    ? "border-zinc-300 bg-zinc-100 text-zinc-400 cursor-not-allowed dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500"
                    : "border-zinc-300 bg-white text-zinc-900 hover:border-red-400 hover:bg-red-50 hover:text-red-700 hover:font-bold dark:border-zinc-700 dark:bg-zinc-900 dark:font-medium dark:text-zinc-400 dark:hover:border-red-500/40 dark:hover:bg-red-500/10 dark:hover:text-red-300",
                ].join(" ")}
              >
                <ShieldCheck
                  className={[
                    "size-3.5 transition-all duration-150 group-hover:scale-110",
                    userHasReported
                      ? "text-zinc-400 dark:text-zinc-500"
                      : "text-zinc-600 group-hover:text-red-700 dark:text-zinc-500 dark:group-hover:text-red-300",
                  ].join(" ")}
                />
                <span className="text-[11px] hidden sm:inline">
                  {userHasReported
                    ? "Đã báo cáo"
                    : checkingReport
                      ? "..."
                      : "Báo cáo bài viết"}
                </span>
              </button>
            )}
          </div>
        </footer>

        <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
          <DialogContent
            className="sm:max-w-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
            onClick={(e) => e.stopPropagation()}
          >
            <DialogTitle className="text-zinc-900 dark:text-zinc-100">
              Báo cáo bài viết
            </DialogTitle>
            <DialogDescription className="text-zinc-600 dark:text-zinc-400">
              Chỉ báo cáo khi bài viết có dấu hiệu vi phạm. Báo cáo sẽ được
              chuyển tới quản trị viên để xem xét.
            </DialogDescription>

            <div className="space-y-3 pt-2">
              <div className="space-y-2">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Chọn lý do báo cáo
                </p>
                <div className="grid gap-2">
                  {REPORT_REASONS.map((reason) => {
                    const isActive = selectedReportReason === reason.value;
                    return (
                      <button
                        key={reason.value}
                        type="button"
                        onClick={() => setSelectedReportReason(reason.value)}
                        className={[
                          "rounded-xl border px-3 py-2 text-left text-sm transition",
                          isActive
                            ? "border-red-300 bg-red-50 text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
                            : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800",
                        ].join(" ")}
                      >
                        {reason.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Mô tả thêm
                </p>
                <Textarea
                  placeholder="Mô tả ngắn gọn lý do bạn cho rằng bài viết này vi phạm..."
                  className="min-h-28 resize-none border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-500"
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  maxLength={1000}
                />
                <p className="mt-1 text-right text-[11px] text-zinc-600 dark:text-zinc-500">
                  {reportDescription.length}/1000
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                className="border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                onClick={() => setIsReportDialogOpen(false)}
              >
                Huỷ
              </Button>
              <Button
                className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 dark:bg-red-500 dark:hover:bg-red-600"
                onClick={handleSubmitReport}
                disabled={reportSubmitting}
              >
                {reportSubmitting ? "Đang gửi..." : "Gửi báo cáo"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog
          open={isReviewDialogOpen}
          onOpenChange={(open) => {
            setIsReviewDialogOpen(open);
            if (open) setActiveReviewTab("write");
          }}
        >
          <DialogContent
            showCloseButton={false}
            className="max-w-[820px] gap-0 overflow-hidden border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0 text-zinc-900 dark:text-zinc-100 sm:max-w-[820px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-zinc-200 dark:border-zinc-800 p-4">
              <div className="flex items-center gap-3">
                <Avatar className="size-10 border border-zinc-300 dark:border-zinc-700">
                  <AvatarImage
                    src={
                      (post as any).authorInfo?.avatarUrl ||
                      "https://i.pravatar.cc/100?img=15"
                    }
                    alt={(post as any).authorInfo?.fullName || "User"}
                  />
                  <AvatarFallback>
                    {((post as any).authorInfo?.fullName || "UN")
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {(post as any).authorInfo?.fullName || "Người dùng"}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-500 dark:text-zinc-400">
                    Đánh giá & uy tín người bán
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsReviewDialogOpen(false)}
                  className="ml-auto rounded-lg p-2 text-zinc-600 dark:text-zinc-400 transition hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-800 dark:hover:text-zinc-200"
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
                      ? "border-zinc-200 bg-zinc-100 text-zinc-900"
                      : "border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800",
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
                      ? "border-zinc-200 bg-zinc-100 text-zinc-900"
                      : "border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800",
                  ].join(" ")}
                >
                  Xem đánh giá ({reviewStats?.totalReviews ?? reviews.length})
                </button>
              </div>
            </div>

            {activeReviewTab === "write" ? (
              <div className="space-y-4 p-4">
                <div>
                  <p className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Bạn đánh giá bài viết này thế nào?
                  </p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setSelectedRating(value)}
                        className="rounded-md border border-zinc-200 dark:border-zinc-700 p-1.5 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <Star
                          className={[
                            "size-6",
                            selectedRating >= value
                              ? "fill-amber-300 text-amber-300"
                              : "text-zinc-500 dark:text-zinc-500",
                          ].join(" ")}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Nhận xét chi tiết
                  </p>
                  <Textarea
                    placeholder="Chia sẻ trải nghiệm của bạn với người bán này..."
                    className="min-h-28 resize-none border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-500"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    maxLength={500}
                  />
                  <p className="mt-1 text-right text-[11px] text-zinc-600 dark:text-zinc-500">
                    {reviewComment.length}/500
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-4">
                  <Button
                    variant="outline"
                    className="border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    onClick={() => setIsReviewDialogOpen(false)}
                  >
                    Huỷ
                  </Button>
                  <Button
                    className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300"
                    onClick={handleSubmitReview}
                    disabled={reviewSubmitting || selectedRating === 0}
                  >
                    {reviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="max-h-[440px] space-y-3 overflow-y-auto p-4">
                {reviewLoading ? (
                  <div className="flex items-center justify-center py-8 text-sm text-zinc-600 dark:text-zinc-500">
                    Đang tải đánh giá...
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="py-8 text-center text-sm text-zinc-600 dark:text-zinc-500">
                    Chưa có đánh giá nào cho bài viết này.
                  </div>
                ) : (
                  reviews.map((review) => (
                    <article
                      key={review.reviewId}
                      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3"
                    >
                      <div className="mb-2 flex items-start gap-2.5">
                        <Avatar className="size-8 border border-zinc-200 dark:border-zinc-700">
                          <AvatarImage
                            src={
                              review.user?.avatarUrl ||
                              "https://i.pravatar.cc/80"
                            }
                            alt={review.user?.fullName}
                          />
                          <AvatarFallback>
                            {review.user?.fullName?.slice(0, 2).toUpperCase() ||
                              "UN"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {review.user?.fullName || "Người dùng"}
                          </p>
                          <p className="text-xs text-zinc-600 dark:text-zinc-500">
                            {new Date(review.createdAt).toLocaleDateString(
                              "vi-VN",
                              {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                              },
                            )}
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
                                : "text-zinc-500",
                            ].join(" ")}
                          />
                        ))}
                      </div>
                      <p className="text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                        {review.comment || "Không có nhận xét."}
                      </p>
                    </article>
                  ))
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        <ShareDialog
          open={isShareDialogOpen}
          onOpenChange={setIsShareDialogOpen}
          shareUrl={`${window.location.origin}/post/${post.id}`}
          title="Chia sẻ bài viết"
        />

        <SavePostDialog
          open={isSavePostDialogOpen}
          onOpenChange={setIsSavePostDialogOpen}
          postId={post.id}
        />

        <Dialog open={showViolationInfo} onOpenChange={setShowViolationInfo}>
          <DialogContent className="max-w-md border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 sm:max-w-lg">
            <DialogTitle className="text-zinc-900 dark:text-zinc-100">
              Thông tin vi phạm
            </DialogTitle>
            <div className="space-y-3 py-2 max-h-[400px] overflow-y-auto">
              {loadingViolationReports ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-400 border-t-transparent" />
                </div>
              ) : violationReports.length > 0 ? (
                <>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Bài viết này đã bị báo cáo {violationReports.length} lần với
                    các lý do sau:
                  </p>
                  {violationReports.map((report) => (
                    <div
                      key={report.reportId}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-500 dark:text-red-400">
                          {REPORT_REASONS.find((r) => r.value === report.reason)
                            ?.label || report.reason}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {new Date(report.createdAt).toLocaleDateString(
                            "vi-VN",
                          )}
                        </span>
                      </div>
                      {report.description && (
                        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                          {report.description}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Người báo cáo: {report.reporter.fullName}
                      </p>
                    </div>
                  ))}
                </>
              ) : (
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 p-4">
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Bài viết này đã bị đánh dấu là vi phạm
                  </p>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    Không có thông tin chi tiết về báo cáo.
                  </p>
                </div>
              )}
              <div className="text-sm text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-700">
                <p>
                  Nếu bạn cho rằng đây là nhầm lẫn, vui lòng liên hệ với quản
                  trị viên để được hỗ trợ.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Appeal Dialog */}
        <Dialog open={showAppealDialog} onOpenChange={setShowAppealDialog}>
          <DialogContent className="max-w-md border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 sm:max-w-lg">
            <DialogTitle className="text-zinc-900 dark:text-zinc-100">
              Khiếu nại bài viết
            </DialogTitle>
            <div className="space-y-4 py-2">
              {userHasAppealed ? (
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 p-4 text-center">
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    Bạn đã gửi khiếu nại cho bài viết này
                  </p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Vui lòng chờ quản trị viên xử lý.
                  </p>
                </div>
              ) : (
                <>
                  <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 p-3">
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Bài viết: {post.title}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Lý do khiếu nại <span className="text-red-500 dark:text-red-400">*</span>
                    </label>
                    <Textarea
                      value={appealReason}
                      onChange={(e) => setAppealReason(e.target.value)}
                      placeholder="Giải thích lý do bạn cho rằng bài viết này không vi phạm..."
                      rows={4}
                      className="resize-none bg-white border-zinc-300 text-zinc-800 placeholder:text-zinc-400 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-600"
                    />
                    <p className="mt-1 text-xs text-zinc-500">
                      {appealReason.length}/1000 ký tự
                    </p>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowAppealDialog(false);
                        setAppealReason("");
                      }}
                      className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                      Hủy
                    </Button>
                    <Button
                      onClick={async () => {
                        if (!appealReason.trim()) {
                          toast.error("Vui lòng nhập lý do khiếu nại");
                          return;
                        }
                        setSubmittingAppeal(true);
                        try {
                          await createAppeal(post.id, appealReason);
                          toast.success("Đã gửi khiếu nại thành công");
                          setUserHasAppealed(true);
                          setShowAppealDialog(false);
                          setAppealReason("");
                        } catch (error) {
                          console.error("Failed to submit appeal:", error);
                          toast.error("Gửi khiếu nại thất bại. Vui lòng thử lại.");
                        } finally {
                          setSubmittingAppeal(false);
                        }
                      }}
                      disabled={submittingAppeal || !appealReason.trim()}
                      className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                      {submittingAppeal ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Đang gửi...
                        </>
                      ) : (
                        "Gửi khiếu nại"
                      )}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </article>

      <LightboxDialog
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        items={mediaItems}
        initialIndex={lightboxIndex}
      />
    </>
  );
}
