import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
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
  MapPin,
  Tag,
  Package,
  User,
  Calendar,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Video,
  ThumbsUp,
  ThumbsDown,
  AlertCircle,
  X,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import TableAdmin from "../common/table-admin";
import postAPI, { type Post } from "@/api/post/postAPI";


interface ActionItem {
  label: string;
  onClick: (row: Post) => void;
  variant?: "default" | "destructive";
  icon?: React.ReactNode;
}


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

const STATUS_MAP: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  PENDING: {
    label: "Chờ duyệt",
    color: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30",
    icon: <Clock className="h-3 w-3 mr-1" />,
  },
  APPROVED: {
    label: "Đã duyệt",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-600/20 dark:text-emerald-400 dark:border-emerald-600/30",
    icon: <CheckCircle2 className="h-3 w-3 mr-1" />,
  },
  REJECTED: {
    label: "Từ chối",
    color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-600/20 dark:text-red-400 dark:border-red-600/30",
    icon: <XCircle className="h-3 w-3 mr-1" />,
  },
};


const StatusBadge = ({ status }: { status: string }) => {
  const cfg = STATUS_MAP[status] ?? {
    label: status,
    color: "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-700 dark:text-zinc-300 dark:border-zinc-600",
    icon: null,
  };
  return (
    <Badge variant="outline" className={`${cfg.color} flex items-center`}>
      {cfg.icon}
      {cfg.label}
    </Badge>
  );
};


const MediaGrid = ({ images }: { images: Post["images"] }) => {
  const [active, setActive] = useState(0);

  if (!images.length)
    return (
      <div className="flex h-60 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex flex-col items-center gap-2 text-zinc-400 dark:text-zinc-600">
          <ImageIcon className="h-10 w-10" />
          <span className="text-xs">Không có ảnh</span>
        </div>
      </div>
    );

  const main = images[active];
  const isVideo = main.mediaType?.startsWith("video/");

  return (
    <div className="space-y-2">
      {/* Main */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex h-72 items-center justify-center">
          {isVideo ? (
            <video
              src={main.publicUrl}
              controls
              className="h-full w-full object-contain"
            />
          ) : (
            <img
              src={main.publicUrl}
              alt=""
              className="h-full w-full object-contain"
            />
          )}
        </div>
        {images.length > 1 && (
          <>
            <button
              onClick={() => setActive((p) => (p - 1 + images.length) % images.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white hover:bg-black/80 dark:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActive((p) => (p + 1) % images.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1 text-white hover:bg-black/80 dark:bg-white/20"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="absolute bottom-2 right-3 rounded-full bg-black/50 px-2 py-0.5 text-xs text-white dark:bg-white/20">
              {active + 1}/{images.length}
            </span>
          </>
        )}
      </div>
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.imageId}
              onClick={() => setActive(i)}
              className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                i === active ? "border-indigo-500" : "border-zinc-300 opacity-60 hover:opacity-100 dark:border-zinc-700"
              }`}
            >
              <img
                src={img.thumbnailUrl ?? img.publicUrl}
                alt=""
                className="h-full w-full object-cover"
              />
              {img.mediaType?.startsWith("video/") && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Video className="h-4 w-4 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};


interface ViewPostDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  post: Post | null;
  onApprove: (post: Post) => void;
  onReject: (post: Post) => void;
  actionLoading?: boolean;
}

const ViewPostDialog = ({
  open,
  onOpenChange,
  post,
  onApprove,
  onReject,
  actionLoading,
}: ViewPostDialogProps) => {
  if (!post) return null;

  const authorInitials = post.author.fullName
    ?.split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-2xl border border-zinc-200 bg-white p-0 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        {/* Header */}
        <DialogHeader className="flex flex-row items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
            <DialogTitle className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
              Chi tiết bài đăng #{post.postId}
            </DialogTitle>
          </div>
          <StatusBadge status={post.status} />
        </DialogHeader>

        {/* Body */}
        <div className="max-h-[75vh] overflow-y-auto px-5 py-4 space-y-5">
          {/* Media */}
          <MediaGrid images={post.images} />

          {/* Title + price */}
          <div>
            <h2 className="text-xl font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
              {post.title}
            </h2>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {fmtPrice(post.price)}
              </span>
              {post.originalPrice > post.price && (
                <span className="text-sm text-zinc-400 line-through dark:text-zinc-500">
                  {fmtPrice(post.originalPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              {
                icon: <User className="h-3.5 w-3.5" />,
                label: "Người đăng",
                value: post.author.fullName,
              },
              {
                icon: <MapPin className="h-3.5 w-3.5" />,
                label: "Địa chỉ",
                value: `${post.address.district}, ${post.address.city}`,
              },
              {
                icon: <Package className="h-3.5 w-3.5" />,
                label: "Tình trạng",
                value: post.conditionGrade,
              },
              {
                icon: <Tag className="h-3.5 w-3.5" />,
                label: "Danh mục",
                value: post.category.name,
              },
              {
                icon: <Calendar className="h-3.5 w-3.5" />,
                label: "Ngày tạo",
                value: fmtDate(post.createdAt),
              },
              {
                icon: <DollarSign className="h-3.5 w-3.5" />,
                label: "Thương hiệu",
                value: post.brand.name,
              },
            ].map(({ icon, label, value }) => (
              <div
                key={label}
                className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <span className="mt-0.5 text-zinc-400 dark:text-zinc-500">{icon}</span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {label}
                  </p>
                  <p className="truncate font-medium text-zinc-700 dark:text-zinc-200">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Attributes */}
          {post.attributes.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Thông số kỹ thuật
              </p>
              <div className="grid grid-cols-2 gap-2">
                {post.attributes.map((a) => (
                  <div
                    key={a.attributeKey}
                    className="flex justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900/40"
                  >
                    <span className="text-zinc-500 dark:text-zinc-400">{a.attributeKey}</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-200">
                      {a.attributeValue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {post.description && (
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Mô tả
              </p>
              <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {post.description}
              </p>
            </div>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-zinc-300 px-2.5 py-0.5 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}

          {/* Rejected reason */}
          {post.status === "REJECTED" && post.rejectedReason && (
            <div className="flex gap-2 rounded-lg border border-red-500/30 bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">Lý do từ chối</p>
                <p className="mt-0.5 text-red-400/80">{post.rejectedReason}</p>
              </div>
            </div>
          )}

          {/* Approved info */}
          {post.status === "APPROVED" && post.approvedAt && (
            <div className="flex gap-2 rounded-lg border border-emerald-500/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <p>Duyệt lúc {fmtDate(post.approvedAt)}</p>
            </div>
          )}
        </div>

        {/* Footer — actions only when PENDING */}
        {post.status === "PENDING" && (
          <DialogFooter className="border-t border-zinc-200 px-5 py-3 dark:border-zinc-800">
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
              className="gap-1.5 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {actionLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ThumbsUp className="h-4 w-4" />
              )}
              Duyệt bài
            </Button>
          </DialogFooter>
        )
        }
      </DialogContent>
    </Dialog>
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
    <DialogContent className="border-zinc-200 bg-white text-zinc-900 max-w-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-5 w-5" />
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
          className="bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
    register,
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
      <DialogContent className="border-zinc-200 bg-white text-zinc-900 max-w-md dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <XCircle className="h-5 w-5" />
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
            <Textarea
              {...register("reason", {
                required: "Vui lòng nhập lý do từ chối",
                minLength: {
                  value: 10,
                  message: "Lý do phải có ít nhất 10 ký tự",
                },
              })}
              rows={4}
              placeholder="Ví dụ: Bài đăng vi phạm quy định, thiếu hình ảnh rõ ràng..."
              className="resize-none bg-white border-zinc-300 text-zinc-800 placeholder:text-zinc-400 focus:border-red-500/60 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-600"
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
              className="bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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


const FilterBar = ({
  searchText,
  onSearchChange,
  statusFilter,
  onStatusChange,
}: {
  searchText: string;
  onSearchChange: (v: string) => void;
  statusFilter: string;
  onStatusChange: (v: string) => void;
}) => {
  const statuses = [
    { value: "", label: "Tất cả" },
    { value: "PENDING", label: "Chờ duyệt" },
    { value: "APPROVED", label: "Đã duyệt" },
    { value: "REJECTED", label: "Từ chối" },
  ];

  return (
    <div className="mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
      <div className="flex flex-1 gap-3 items-center flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          <Input
            placeholder="Tìm kiếm bài đăng..."
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>
        <div className="flex gap-2">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => onStatusChange(s.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition border ${
                statusFilter === s.value
                  ? "bg-indigo-500 border-indigo-500 text-white dark:bg-indigo-600"
                  : "border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:text-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};


export const PostManagement = () => {
  const [data, setData] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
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
      const response = await postAPI.searchPosts({
        keyword: searchText || undefined,
        page,
        size: pageSize,
      });
      if (response.status.code === "200") {
        // Handle both nested array [[{...}]] and flat array [{...}]
        let rows: Post[] = [];
        if (Array.isArray(response.data)) {
          const first = response.data[0];
          if (Array.isArray(first)) {
            rows = first;
          } else {
            rows = response.data;
          }
        }
        const filtered = statusFilter
          ? rows.filter((p) => p.status === statusFilter)
          : rows;
        setData(filtered);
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
  }, [page, pageSize, searchText, statusFilter]);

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

  // ---- Open approve from view dialog ----
  const handleApproveFromView = (post: Post) => {
    setApprovePost(post);
    setApproveOpen(true);
  };

  // ---- Open reject from view dialog ----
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
          if (!a) return <span className="text-zinc-500 dark:text-zinc-400"></span>;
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
          <span className="font-medium text-emerald-600 dark:text-emerald-400 text-sm">
            {fmtPrice(row.original.price)}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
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
  const actions = useMemo<ActionItem[]>(
    () => [
      {
        label: "Xem chi tiết",
        icon: <Eye className="h-4 w-4" />,
        onClick: (post: Post) => {
          setViewPost(post);
          setViewOpen(true);
        },
      },
      {
        label: "Duyệt bài đăng",
        icon: <ThumbsUp className="h-4 w-4" />,
        onClick: (post: Post) => {
          setApprovePost(post);
          setApproveOpen(true);
        },
      },
      {
        label: "Từ chối bài đăng",
        icon: <ThumbsDown className="h-4 w-4" />,
        variant: "destructive" as const,
        onClick: (post: Post) => {
          setRejectPost(post);
          setRejectOpen(true);
        },
      },
    ],
    []
  );

  return (
    <div className=" space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Quản lý bài đăng</h1>
        <p className="text-zinc-500 mt-1 dark:text-zinc-400">
          Xem xét, duyệt hoặc từ chối các bài đăng trong hệ thống
        </p>
      </div>

      {/* Filter */}
      <FilterBar
        searchText={searchText}
        onSearchChange={(v) => { setSearchText(v); setPage(1); }}
        statusFilter={statusFilter}
        onStatusChange={(v) => { setStatusFilter(v); setPage(1); }}
      />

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
        emptyMessage="Không có bài đăng nào"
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

export default PostManagement;