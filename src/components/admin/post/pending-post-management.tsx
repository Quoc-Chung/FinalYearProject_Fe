import { useState, useEffect, useCallback, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import {
  Eye,
  Search,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Tag,
  Package,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  ThumbsUp,
  ThumbsDown,
  X,
  Play,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import TableAdmin from "../common/table-admin";
import postAPI, { type Post } from "@/api/post/postAPI";


const fmtPrice = (n: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

const fmtDate = (s?: string | null) => {
  if (!s) return "—";
  return new Date(s).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

interface ViewPostDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  post: Post | null;
  onApprove: (post: Post) => void;
  onReject: (post: Post) => void;
  actionLoading?: boolean;
}

// ─── Media Grid giống PostCard ───────────────────────────────────────────────────
function DetailMediaGrid({ images }: { images: Post["images"] }) {
  const [active, setActive] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="mb-4 h-[360px] overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex h-full items-center justify-center bg-zinc-50 dark:bg-zinc-900">
          <div className="rounded-xl bg-zinc-200 p-4 dark:bg-zinc-800">
            <ImageIcon className="h-10 w-10 text-zinc-400 dark:text-indigo-300" />
          </div>
        </div>
      </div>
    );
  }

  const getThumb = (img: Post["images"][0]) =>
    img.mediaType?.startsWith("video/") ? img.thumbnailUrl ?? img.publicUrl : img.publicUrl;

  const main = images[active];
  const isVideo = main.mediaType?.startsWith("video/");

  return (
    <div className="mb-4 space-y-2">
      {/* Main media */}
      <div className="relative h-[360px] overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex h-full items-center justify-center">
          {isVideo ? (
            <video
              src={main.publicUrl}
              controls
              className="max-h-full max-w-full object-contain"
              poster={main.thumbnailUrl ?? undefined}
            />
          ) : (
            <img
              src={main.publicUrl}
              alt=""
              className="max-h-full max-w-full object-contain transition duration-200"
            />
          )}
        </div>

        {/* Counter */}
        {images.length > 1 && (
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-zinc-300 bg-white/60 px-3 py-0.5 text-xs text-zinc-600 backdrop-blur-sm dark:border-zinc-700 dark:bg-black/60 dark:text-zinc-400">
            {active + 1} / {images.length}
          </span>
        )}

        {/* Prev / Next */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setActive((p) => (p - 1 + images.length) % images.length); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-300 bg-white/80 p-2 text-zinc-600 backdrop-blur-sm transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setActive((p) => (p + 1) % images.length); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-300 bg-white/80 p-2 text-zinc-600 backdrop-blur-sm transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Close button */}
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-2.5 top-2.5 rounded-md border border-zinc-300 bg-white/80 p-1.5 text-zinc-500 backdrop-blur-sm transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.imageId}
              type="button"
              onClick={(e) => { e.stopPropagation(); setActive(i); }}
              className={[
                "relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition",
                i === active ? "border-indigo-500" : "border-zinc-300 opacity-60 hover:opacity-100 dark:border-zinc-700 dark:opacity-60",
              ].join(" ")}
            >
              <img
                src={getThumb(img)}
                alt=""
                className="h-full w-full object-cover"
              />
              {img.mediaType?.startsWith("video/") && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Play className="h-4 w-4 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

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
function AdminMediaGrid({
  images,
  onClickItem,
}: {
  images: Post["images"];
  onClickItem: (index: number) => void;  // thêm prop này
}) {
  const items: MediaItem[] = (images ?? []).map((img) => ({
    imageId: img.imageId,
    mediaType: img.mediaType?.startsWith("video/") ? "VIDEO" : "IMAGE",
    publicUrl: img.publicUrl,
    thumbnailUrl: img.thumbnailUrl ?? null,
    sortOrder: img.sortOrder ?? 0,
    width: img.width ?? 0,
    height: img.height ?? 0,
    duration: img.duration ?? null,
  }));

  const getThumb = (item: MediaItem) =>
    item.mediaType === "VIDEO" ? (item.thumbnailUrl ?? null) : item.publicUrl;

  const count = items.length;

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
        className={["relative overflow-hidden cursor-pointer group", className].join(" ")}
        onClick={(e) => {
          e.stopPropagation();
          onClickItem(index);  // gọi callback thay vì setState
        }}
      >
        {thumb ? (
          <img
            src={thumb}
            alt=""
            className="absolute inset-0 w-full h-full object-cover transition duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-900">
            <ImageIcon className="size-7 text-zinc-400" />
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
      <div className="mb-4 h-48 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <ImageIcon className="size-10 text-zinc-300 dark:text-zinc-700" />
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

function AdminLightbox({
  open,
  onOpenChange,
  items,
  initialIndex,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  items: MediaItem[];
  initialIndex: number;
}) {
  const [current, setCurrent] = useState(initialIndex);

  useEffect(() => {
    if (open) setCurrent(initialIndex);
  }, [open, initialIndex]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setCurrent((i) => (i - 1 + items.length) % items.length);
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
          <div className="relative flex flex-1 items-center justify-center bg-zinc-100 dark:bg-zinc-950" style={{ minHeight: 360, maxHeight: "75vh" }}>
            {isVideo ? (
              <video key={item.publicUrl} src={item.publicUrl} controls className="max-h-[72vh] max-w-full object-contain" poster={item.thumbnailUrl ?? undefined} />
            ) : (
              <img src={item.publicUrl} alt="" className="max-h-[72vh] max-w-full object-contain" />
            )}
            <button type="button" onClick={() => onOpenChange(false)} className="absolute right-2.5 top-2.5 rounded-md border border-zinc-300 bg-white/80 p-1.5 text-zinc-600 backdrop-blur-sm transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-400">
              <X className="size-3.5" />
            </button>
            {items.length > 1 && (
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-zinc-300 bg-white/80 px-3 py-0.5 text-xs text-zinc-600 backdrop-blur-sm dark:border-zinc-700 dark:bg-black/60 dark:text-zinc-500">
                {current + 1} / {items.length}
              </span>
            )}
            {items.length > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); setCurrent((i) => (i - 1 + items.length) % items.length); }} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-300 bg-white/80 p-2 text-zinc-700 backdrop-blur-sm transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300">
                  <ChevronLeft className="size-5" />
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); setCurrent((i) => (i + 1) % items.length); }} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-300 bg-white/80 p-2 text-zinc-700 backdrop-blur-sm transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-300">
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>
          {items.length > 1 && (
            <div className="flex w-[76px] shrink-0 flex-col gap-1.5 overflow-y-auto border-l border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-950">
              {items.map((it, idx) => {
                const thumb = it.mediaType === "VIDEO" ? it.thumbnailUrl : it.publicUrl;
                return (
                  <button key={it.imageId} type="button" onClick={(e) => { e.stopPropagation(); setCurrent(idx); }}
                    className={["relative aspect-square w-full shrink-0 overflow-hidden rounded-md border-2 transition",
                      idx === current ? "border-zinc-400 dark:border-zinc-100" : "border-zinc-300 opacity-50 hover:opacity-90 dark:border-zinc-800"].join(" ")}>
                    {thumb ? <img src={thumb} alt="" className="size-full object-cover" /> : <div className="flex size-full items-center justify-center bg-zinc-200"><ImageIcon className="size-3.5 text-zinc-500" /></div>}
                    {it.mediaType === "VIDEO" && <div className="absolute inset-0 flex items-center justify-center bg-black/40"><Play className="size-2.5 fill-white text-white" /></div>}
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

const ViewPostDialog = ({
  open,
  onOpenChange,
  post,
  onApprove,
  onReject,
  actionLoading,
}: ViewPostDialogProps) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  if (!post) return null;

  const mediaItems: MediaItem[] = (post.images ?? []).map((img) => ({
    imageId: img.imageId,
    mediaType: img.mediaType?.startsWith("video/") ? "VIDEO" : "IMAGE",
    publicUrl: img.publicUrl,
    thumbnailUrl: img.thumbnailUrl ?? null,
    sortOrder: img.sortOrder ?? 0,
    width: img.width ?? 0,
    height: img.height ?? 0,
    duration: img.duration ?? null,
  }));

  const authorInitials = post.author.fullName
    ?.split(" ")
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const avatarFallback = authorInitials || "UN";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="max-w-2xl! gap-0 overflow-hidden border border-zinc-200 bg-white p-0 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
        >
          {/* Header */}
          <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <Avatar className="size-8 border border-zinc-200 shrink-0 dark:border-zinc-700/80">
                {post.author.avatarUrl ? (
                  <AvatarImage src={post.author.avatarUrl} alt={post.author.fullName} />
                ) : null}
                <AvatarFallback className="bg-indigo-100 text-[10px] text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">
                  {avatarFallback}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {post.author.fullName}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {post.address ? `${post.address.district}, ${post.address.city}` : ""} •{" "}
                  {fmtDate(post.createdAt)}
                </p>
              </div>
              <Badge
                variant="outline"
                className="bg-amber-50 text-amber-600 border-amber-200 flex items-center shrink-0 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30"
              >
                <Clock className="h-3 w-3 mr-1" />
                Chờ duyệt
              </Badge>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 shrink-0 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="max-h-[75vh] overflow-y-auto no-scrollbar px-5 py-4">
            {/* Title */}
            <h2 className="mb-3 text-[22px] leading-[1.35] font-semibold text-zinc-900 dark:text-zinc-50">
              {post.title}
            </h2>

            {/* Media Grid */}
            <AdminMediaGrid
              images={post.images}
              onClickItem={(index) => {
                setLightboxIndex(index);
                setLightboxOpen(true);
              }}
            />

            {/* Price */}
            <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-2xl font-semibold text-black dark:text-white">
                {fmtPrice(post.price)}
              </span>
              {post.originalPrice > post.price && (
                <span className="text-sm text-zinc-400 line-through dark:text-zinc-500">
                  {fmtPrice(post.originalPrice)}
                </span>
              )}
              <span className="rounded-full bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {post.conditionGrade}
              </span>
            </div>

            {/* Description */}
            {post.description && (
              <p className="mb-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap">
                {post.description.replace(/\\n/g, "\n")}
              </p>
            )}


            {/* Meta info - category, brand */}
            <div className="mb-4 flex flex-wrap gap-3 text-sm text-zinc-600 dark:text-zinc-300">
              {post.category && (
                <span className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                  {post.category.name}
                </span>
              )}
              {post.brand && (
                <span className="flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                  {post.brand.name}
                </span>
              )}
            </div>

            {/* Attributes */}
            {post.attributes && post.attributes.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Thông số kỹ thuật
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {post.attributes.map((a) => (
                    <div
                      key={a.attributeKey}
                      className="flex justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900/40"
                    >
                      <span className="text-zinc-500 dark:text-zinc-500">{a.attributeKey}</span>
                      <span className="font-medium text-zinc-700 dark:text-zinc-200">
                        {a.attributeValue}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-zinc-300 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-200"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-zinc-200 px-5 py-3 flex items-center justify-end gap-2 dark:border-zinc-800">
            <Button
              variant="outline"
              onClick={() => onReject(post)}
              disabled={actionLoading}
              className="gap-1.5 border-red-200 text-red-600 hover:border-red-400 hover:bg-red-50 dark:border-red-500/40 dark:text-red-400 dark:hover:border-red-400 dark:hover:bg-red-500/10"
            >
              <ThumbsDown className="h-4 w-4" />
              Từ chối
            </Button>
            <Button
              onClick={() => onApprove(post)}
              disabled={actionLoading}
              className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
            >
              Duyệt bài
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AdminLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        items={mediaItems}
        initialIndex={lightboxIndex}
      />
    </>
  );
};

interface ApproveDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  post: Post | null;
  onConfirm: () => void;
  loading?: boolean;
}

const ApproveDialog = ({
  open,
  onOpenChange,
  post,
  onConfirm,
  loading,
}: ApproveDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-md border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <DialogHeader>
        <DialogTitle className="text-zinc-900 dark:text-zinc-100">
          Xác nhận duyệt bài
        </DialogTitle>
      </DialogHeader>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Bạn có chắc chắn muốn duyệt bài đăng{" "}
        <span className="font-medium text-zinc-800 dark:text-zinc-200">"{post?.title}"</span>?
        Bài sẽ xuất hiện công khai ngay sau khi duyệt.
      </p>
      <DialogFooter className="gap-2">
        <Button
          variant="outline"
          onClick={() => onOpenChange(false)}
          className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Hủy
        </Button>
        <Button
            onClick={onConfirm}
            disabled={loading}
            className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang duyệt...
              </>
            ) : (
              "Xác nhận duyệt"
            )}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

interface RejectDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  post: Post | null;
  onConfirm: (reason: string) => void;
  loading?: boolean;
}

const RejectDialog = ({
  open,
  onOpenChange,
  post,
  onConfirm,
  loading,
}: RejectDialogProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ reason: string }>();

  useEffect(() => {
    if (open) reset({ reason: "" });
  }, [open, reset]);

  const onSubmit = ({ reason }: { reason: string }) => onConfirm(reason);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <DialogHeader>
          <DialogTitle className="text-zinc-900 dark:text-zinc-100">
            Từ chối bài đăng
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Bạn sắp từ chối bài đăng{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">"{post?.title}"</span>.
          Vui lòng cung cấp lý do để người đăng biết và chỉnh sửa lại.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm text-zinc-600 dark:text-zinc-400">
              Lý do từ chối <span className="text-red-500 dark:text-red-400">*</span>
            </Label>
            <Controller
              name="reason"
              control={control}
              rules={{
                required: "Vui lòng nhập lý do từ chối",
                minLength: {
                  value: 5,
                  message: "Lý do phải có ít nhất 5 ký tự",
                },
              }}
              render={({ field }) => (
                <Textarea
                  {...field}
                  rows={4}
                  placeholder="Ví dụ: Bài đăng vi phạm quy định, thiếu hình ảnh rõ ràng..."
                  className="resize-none bg-white border-zinc-300 text-zinc-800 placeholder:text-zinc-400 focus:border-red-500/60 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-600"
                />
              )}
            />
            {errors.reason && (
              <p className="text-xs text-red-500 dark:text-red-400">{errors.reason.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang từ chối...
                </>
              ) : (
                "Xác nhận từ chối"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export const PendingPostManagement = () => {
  const [data, setData] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Dialogs
  const [viewPost, setViewPost] = useState<Post | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const [approvePost, setApprovePost] = useState<Post | null>(null);
  const [approveOpen, setApproveOpen] = useState(false);

  const [rejectPost, setRejectPost] = useState<Post | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);

  // ---- Fetch ----
  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await postAPI.searchPendingPosts({
        keyword: searchText || undefined,
        page,
        size: pageSize,
      });
      if (response.status.code === "200") {
        setData(response.data || []);
        if (response.page) {
          setTotalPages(response.page.total_pages);
          setTotalRecords(response.page.total_elements);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách bài đăng");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchText]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // ---- Approve ----
  const handleConfirmApprove = async () => {
    if (!approvePost) return;
    setActionLoading(true);
    try {
      const res = await postAPI.approvePost(approvePost.postId);
      if (res.status.code === "200") {
        toast.success("Duyệt bài đăng thành công");
        setApproveOpen(false);
        setViewOpen(false);
        fetchPosts();
      } else {
        toast.error(res.status.message);
      }
    } catch {
      toast.error("Không thể duyệt bài đăng");
    } finally {
      setActionLoading(false);
    }
  };

  // ---- Reject ----
  const handleConfirmReject = async (reason: string) => {
    if (!rejectPost) return;
    setActionLoading(true);
    try {
      const res = await postAPI.rejectPost(rejectPost.postId, reason as string);
      if (res.status.code === "200") {
        toast.success("Đã từ chối bài đăng");
        setRejectOpen(false);
        setViewOpen(false);
        fetchPosts();
      } else {
        toast.error(res.status.message);
      }
    } catch {
      toast.error("Không thể từ chối bài đăng");
    } finally {
      setActionLoading(false);
    }
  };

  // ---- Open from view dialog ----
  const handleApproveFromView = (post: Post) => {
    setApprovePost(post);
    setApproveOpen(true);
  };

  const handleRejectFromView = (post: Post) => {
    setRejectPost(post);
    setRejectOpen(true);
  };

  // ---- Table columns ----
  const columns = useMemo<ColumnDef<Post, any>[]>(
    () => [
      {
        accessorKey: "postId",
        header: "Mã",
        size: 60,
        cell: ({ row }) => (
          <span className="text-zinc-500 text-xs dark:text-zinc-400">#{row.original.postId}</span>
        ),
      },
      {
        accessorKey: "title",
        header: "Bài đăng",
        cell: ({ row }) => {
          const p = row.original;
          const thumb = p.images?.[0]?.thumbnailUrl ?? p.images?.[0]?.publicUrl;
          return (
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                {thumb ? (
                  <img
                    src={thumb}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <ImageIcon className="h-4 w-4 text-zinc-400 dark:text-zinc-600" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate max-w-[240px] text-sm font-medium text-zinc-900 dark:text-zinc-200">
                  {p.title}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {p.category?.name} · {p.brand?.name}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "author",
        header: "Người đăng",
        cell: ({ row }) => {
          const a = row.original.author;
          if (!a) return <span className="text-zinc-500 dark:text-zinc-400">—</span>;
          return (
            <div className="flex items-center gap-2">
              <Avatar className="h-7 w-7">
                {a.avatarUrl ? (
                  <AvatarImage src={a.avatarUrl} />
                ) : null}
                <AvatarFallback className="bg-indigo-100 text-[10px] text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">
                  {a.fullName
                    ?.split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm text-zinc-700 dark:text-zinc-300">{a.fullName}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "price",
        header: "Giá",
        cell: ({ row }) => (
          <span className="font-medium text-black dark:text-white text-sm">
            {fmtPrice(row.original.price)}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => (
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {fmtDate(row.original.createdAt)}
          </span>
        ),
      },
    ],
    []
  );

  // ---- Table actions ----
  const actions = useMemo(() => [
      {
        label: "Xem chi tiết",
        icon: <Eye className="h-4 w-4" />,
        onClick: (post: Post) => {
          setViewPost(post);
          setViewOpen(true);
        },
      },
      {
        label: "Từ chối",
        icon: <ThumbsDown className="h-4 w-4" />,
        variant: "destructive" as const,
        onClick: (post: Post) => {
          setRejectPost(post);
          setRejectOpen(true);
        },
      },
    ], []);

  return (
    <div className="px-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Duyệt bài đăng</h1>
          <p className="text-zinc-500 mt-1 dark:text-zinc-400">
            Xem xét và duyệt các bài đăng đang chờ xử lý
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchPosts()}
          className="gap-2 border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <RefreshCw className="h-4 w-4" />
          Làm mới
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          <Input
            placeholder="Tìm kiếm bài đăng đang chờ duyệt..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            className="pl-9 bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-4 py-2 dark:bg-amber-500/10 dark:border-amber-500/30">
          <Clock className="h-4 w-4 text-amber-500 dark:text-amber-400" />
          <span className="text-sm text-amber-700 dark:text-amber-300">
            <span className="font-semibold">{totalRecords}</span> bài đang chờ duyệt
          </span>
        </div>
      </div>

      {/* Table */}
      <TableAdmin<Post>
        columns={columns}
        data={data}
        loading={loading}
        actions={actions}
        pagination={{
          currentPage: page,
          totalPages,
          totalRecords,
          pageSize,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        emptyMessage="Không có bài đăng nào đang chờ duyệt"
      />

      {/* ---- Dialogs ---- */}

      {/* 1. View detail */}
      <ViewPostDialog
        open={viewOpen}
        onOpenChange={setViewOpen}
        post={viewPost}
        onApprove={handleApproveFromView}
        onReject={handleRejectFromView}
        actionLoading={actionLoading}
      />

      {/* 2. Approve confirm */}
      <ApproveDialog
        open={approveOpen}
        onOpenChange={setApproveOpen}
        post={approvePost}
        onConfirm={handleConfirmApprove}
        loading={actionLoading}
      />

      {/* 3. Reject with reason */}
      <RejectDialog
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        post={rejectPost}
        onConfirm={handleConfirmReject}
        loading={actionLoading}
      />
    </div>
  );
};

export default PendingPostManagement;
