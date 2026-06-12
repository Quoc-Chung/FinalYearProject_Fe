import { CheckCircle2, Star, UserCheck, TrendingUp, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/types/auth";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Pencil,
  EyeOff,
  Eye,
  CheckCircle,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";
import postAPI from "@/api/post/postAPI";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import conversationAPI, {
  type ConversationResponse,
  type ParticipantInfo,
} from "@/api/conversation/conversationAPI";
import transactionAPI from "@/api/transaction/transactionAPI";
import { toast } from "sonner";
import { useAppSelector } from "@/store";

type PostStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "SOLD"
  | "HIDDEN"
  | "VIOLATION";
type MediaType = "IMAGE" | "VIDEO";

type ProfileAddress = {
  addressId: number;
  province: string;
  district: string;
  ward?: string;
  addressLine?: string;
  isDefault: boolean;
};

type ProfilePostImage = {
  imageId: number;
  mediaType: MediaType;
  objectKey: string;
  thumbnailUrl?: string | null;
  fileName: string;
  sortOrder: number;
};

type ProfilePost = {
  postId: number;
  title: string;
  categoryName: string;
  brandName?: string;
  price: number;
  originalPrice?: number;
  conditionGrade?: string;
  status: PostStatus;
  createdAt: string;
  address: Pick<ProfileAddress, "province" | "district" | "ward">;
  images: ProfilePostImage[];
};

function formatCurrency(value: number) {
  return `${value.toLocaleString("vi-VN")} đ`;
}

function statusClasses(status: User["status"]) {
  if (status === "ACTIVE")
    return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30";
  if (status === "BANNED")
    return "bg-rose-500/15 text-rose-300 ring-rose-500/30";
  return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30";
}

function postStatusClasses(status: PostStatus) {
  if (status === "APPROVED")
    return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30";
  if (status === "PENDING")
    return "bg-amber-500/15 text-amber-300 ring-amber-500/30";
  if (status === "SOLD") return "bg-sky-500/15 text-sky-300 ring-sky-500/30";
  if (status === "REJECTED")
    return "bg-rose-500/15 text-rose-300 ring-rose-500/30";
  if (status === "HIDDEN")
    return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30";
  if (status === "VIOLATION")
    return "bg-red-500/15 text-red-300 ring-red-500/30";
  return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30";
}

function getStatusLabel(status: PostStatus): string {
  switch (status) {
    case "APPROVED":
      return "Đã duyệt";
    case "PENDING":
      return "Chờ duyệt";
    case "SOLD":
      return "Đã bán";
    case "REJECTED":
      return "Từ chối";
    case "HIDDEN":
      return "Đã ẩn";
    case "VIOLATION":
      return "Vi phạm";
    default:
      return status;
  }
}

function ProfileOverviewSection({
  currentUser,
  formValues,
  summary,
}: {
  currentUser: User;
  formValues: { avatarUrl: string; fullName: string };
  summary: {
    approved: number;
    pending: number;
    followers: number;
    rating: number;
    reviewCount: number;
    totalValue: number;
  };
}) {
  return (
    <Card className="border border-zinc-200 bg-white py-5 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-linear-to-br dark:from-zinc-900 dark:to-zinc-950 dark:text-zinc-100">
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar className="size-16 border border-zinc-200 dark:border-zinc-700">
            <AvatarImage
              src={formValues.avatarUrl || currentUser.avatarUrl || ""}
              alt={currentUser.fullName}
            />
            <AvatarFallback className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
              {currentUser.fullName?.slice(0, 2).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-500">
                  Hồ sơ cá nhân
                </p>
                <h1 className="truncate text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {currentUser.fullName}
                </h1>
              </div>
            </div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {currentUser.bio || "Chưa có giới thiệu"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                  currentUser.status === "ACTIVE"
                    ? "bg-emerald-500/15 text-emerald-600 ring-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
                    : currentUser.status === "BANNED"
                      ? "bg-rose-500/15 text-rose-600 ring-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30"
                      : "bg-zinc-500/15 text-zinc-600 ring-zinc-500/30 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-500/30",
                )}
              >
                <CheckCircle2 className="size-3.5" />
                {currentUser.status}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-600 ring-1 ring-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30">
                <Star className="size-3.5" />
                {currentUser.trustScore} điểm đánh giá
              </span>
            </div>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:w-[270px]">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <Users className="size-3.5 text-blue-600 dark:text-blue-400" />
              <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                {summary.followers}
              </p>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              Người theo dõi
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                {summary.approved}
              </p>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              Bài đăng được duyệt
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <UserCheck className="size-3.5 text-purple-600 dark:text-purple-400" />
              <p className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                {summary.reviewCount > 0 ? summary.reviewCount : "0"}
              </p>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              Số lượt đánh giá
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <Star className="size-3.5 fill-amber-400 text-amber-600 dark:text-amber-400" />
              <p className="text-lg font-semibold text-amber-600 dark:text-amber-400">
                {summary.rating > 0 ? summary.rating.toFixed(1) : "0.0"}
              </p>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-500">
              Điểm đánh giá
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AccountInfoSection({ currentUser }: { currentUser: User }) {
  return (
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex w-full items-center justify-between">
          <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
            Thông tin tài khoản
          </CardTitle>
          <Link to="/edit-profile">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Pencil className="size-3.5" />
              Chỉnh sửa hồ sơ
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Tên người dùng
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.fullName}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Số điện thoại
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.phone || "Chưa cập nhật"}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Email
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.email}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Trạng thái
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.status}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function PostsListSection({
  posts,
  postsLoading,
  onPostsChange,
}: {
  posts: ProfilePost[];
  postsLoading?: boolean;
  onPostsChange?: () => void;
}) {
  const currentUser = useAppSelector((state) => state.auth.user);
  const [soldDialogOpen, setSoldDialogOpen] = useState(false);
  const [selectedPostForSold, setSelectedPostForSold] =
    useState<ProfilePost | null>(null);
  const [isMarkingSold, setIsMarkingSold] = useState(false);
  const [conversations, setConversations] = useState<ConversationResponse[]>(
    [],
  );
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState<ParticipantInfo | null>(
    null,
  );

  const handleHidePost = async (e: React.MouseEvent, postId: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await postAPI.hidePost(postId);
      onPostsChange?.();
    } catch (error) {
      console.error("Failed to hide post:", error);
    }
  };

  const handleUnhidePost = async (e: React.MouseEvent, postId: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await postAPI.unhidePost(postId);
      onPostsChange?.();
    } catch (error) {
      console.error("Failed to unhide post:", error);
    }
  };

  const fetchConversations = async () => {
    setConversationsLoading(true);
    try {
      const response = await conversationAPI.getAllConversations(0, 50);
      if (response.status.code === "200" && Array.isArray(response.data)) {
        setConversations(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    } finally {
      setConversationsLoading(false);
    }
  };

  const openSoldDialog = async (e: React.MouseEvent, post: ProfilePost) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedPostForSold(post);
    setSelectedBuyer(null);
    await fetchConversations();
    setSoldDialogOpen(true);
  };

  const handleMarkAsSold = async () => {
    if (!selectedPostForSold || !selectedBuyer) {
      toast.error("Vui lòng chọn người mua");
      return;
    }
    if (isMarkingSold) return;
    setIsMarkingSold(true);
    try {
      await transactionAPI.markAsSold({
        postId: selectedPostForSold.postId,
        buyerId: selectedBuyer.userId,
      });
      setSoldDialogOpen(false);
      setSelectedPostForSold(null);
      setSelectedBuyer(null);
      onPostsChange?.();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.status?.message || "Đánh dấu thất bại",
      );
      setIsMarkingSold(false);
    }
  };

  if (postsLoading) {
    return (
      <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <CardHeader>
          <Skeleton className="mb-1 h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-3 w-64 rounded bg-zinc-200 dark:bg-zinc-800" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 sm:flex-row dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <Skeleton className="h-28 w-full rounded-lg bg-zinc-200 sm:w-44 dark:bg-zinc-800" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-3 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <CardHeader>
          <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
            Danh sách bài đăng
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 no-scrollbar max-h-[410px] overflow-y-auto">
          {posts.map((post) => {
            const firstImage = post.images
              .slice()
              .sort((a, b) => a.sortOrder - b.sortOrder)[0];
            const isVideo = firstImage?.mediaType === "VIDEO";
            const imageSrc = isVideo
              ? firstImage?.thumbnailUrl || firstImage?.objectKey
              : firstImage?.objectKey;
            return (
              <Link key={post.postId} to={`/post/${post.postId}`}>
                <article className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 transition-all hover:border-zinc-400 hover:bg-zinc-100 sm:flex-row cursor-pointer dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/60">
                  <div className="relative h-28 w-full overflow-hidden rounded-lg border border-zinc-200 sm:w-44 dark:border-zinc-700">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500">
                        <span className="text-xs">Không có ảnh</span>
                      </div>
                    )}
                    {isVideo && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                          <svg
                            className="size-5 text-white"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <p className="line-clamp-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {post.title}
                      </p>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1",
                          post.status === "APPROVED"
                            ? "bg-emerald-500/15 text-emerald-600 ring-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
                            : post.status === "PENDING"
                              ? "bg-amber-500/15 text-amber-600 ring-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30"
                              : post.status === "SOLD"
                                ? "bg-sky-500/15 text-sky-600 ring-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30"
                                : post.status === "REJECTED"
                                  ? "bg-rose-500/15 text-rose-600 ring-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30"
                                  : "bg-zinc-500/15 text-zinc-600 ring-zinc-500/30 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-500/30",
                        )}
                      >
                        {getStatusLabel(post.status)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {post.categoryName}
                      {post.brandName ? ` • ${post.brandName}` : ""} • Tình
                      trạng {post.conditionGrade ?? "N/A"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-end gap-2">
                      <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                        {formatCurrency(post.price)}
                      </p>
                      {post.originalPrice && (
                        <p className="text-xs text-zinc-400 line-through dark:text-zinc-500">
                          {formatCurrency(post.originalPrice)}
                        </p>
                      )}
                    </div>
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                      Địa chỉ giao dịch:{" "}
                      {post.address.ward ? `${post.address.ward}, ` : ""}
                      {post.address.district}, {post.address.province}
                    </p>
                    {post.status === "HIDDEN" ? (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 gap-1 border-zinc-300 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          onClick={(e) => handleUnhidePost(e, post.postId)}
                        >
                          <Eye className="size-3" />
                          Hủy ẩn bài
                        </Button>
                      </div>
                    ) : post.status !== "SOLD" ? (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 gap-1 border-zinc-300 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          onClick={(e) => handleHidePost(e, post.postId)}
                        >
                          <EyeOff className="size-3" />
                          Ẩn bài
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 gap-1 border-zinc-300 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          onClick={(e) => openSoldDialog(e, post)}
                        >
                          <CheckCircle className="size-3" />
                          Đánh dấu đã bán
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </article>
              </Link>
            );
          })}
        </CardContent>
      </Card>

      <Dialog open={soldDialogOpen} onOpenChange={setSoldDialogOpen}>
        <DialogContent className="max-w-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="size-5" />
              Xác nhận đánh dấu đã bán
            </DialogTitle>
            <DialogDescription className="text-zinc-600 dark:text-zinc-400">
              Chọn người mua từ danh sách cuộc trò chuyện và xác nhận đánh dấu
              bài đăng là đã bán.
            </DialogDescription>
          </DialogHeader>

          {selectedPostForSold && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                {selectedPostForSold.title}
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {formatCurrency(selectedPostForSold.price)}
              </p>
            </div>
          )}

          {/* Buyer selection */}
          <div className="flex-1 overflow-y-auto">
            <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Chọn người mua <span className="text-red-500">*</span>
            </label>
            {conversationsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <Skeleton className="size-10 rounded-full" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-200 p-6 text-center dark:border-zinc-800">
                <MessageSquare className="mb-2 size-10 text-zinc-300 dark:text-zinc-700" />
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Chưa có cuộc trò chuyện nào. Hãy nhắn tin cho người mua trước.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {conversations.map((conv) => {
                  // Get the other participant (not current user)
                  const otherParticipant = conv.participants.find(
                    (p) => p.userId !== currentUser?.userId,
                  );
                  if (!otherParticipant) return null;

                  const isSelected =
                    selectedBuyer?.userId === otherParticipant.userId;
                  return (
                    <button
                      key={conv.conversationId}
                      type="button"
                      onClick={() => setSelectedBuyer(otherParticipant)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all",
                        isSelected
                          ? "border-emerald-500 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/30"
                          : "border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/50",
                      )}
                    >
                      <Avatar className="size-10 border border-zinc-200 dark:border-zinc-700">
                        <AvatarImage
                          src={otherParticipant.avatarUrl || undefined}
                          alt={otherParticipant.fullName}
                        />
                        <AvatarFallback>
                          {otherParticipant.fullName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            "truncate font-medium",
                            isSelected
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-zinc-900 dark:text-zinc-100",
                          )}
                        >
                          {otherParticipant.fullName}
                        </p>
                        <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {conv.lastMessage
                            ? typeof conv.lastMessage === "string"
                              ? conv.lastMessage
                              : conv.lastMessage.content
                            : "Chưa có tin nhắn"}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500">
                          <CheckCircle className="size-3 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSoldDialogOpen(false);
                setSelectedBuyer(null);
              }}
              disabled={isMarkingSold}
              className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Hủy
            </Button>
            <Button
              onClick={handleMarkAsSold}
              disabled={isMarkingSold || !selectedBuyer}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isMarkingSold ? "Đang xử lý..." : "Xác nhận đã bán"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function UserAccountInfoSection({ currentUser }: { currentUser: User }) {
  return (
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
          Thông tin tài khoản
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Tên người dùng
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.fullName}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Số điện thoại
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.phone || "Chưa cập nhật"}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Email
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.email}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-500">
            Trạng thái
          </p>
          <p className="truncate text-sm text-zinc-900 dark:text-zinc-100">
            {currentUser.status}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function UserPostsListSection({
  posts,
  postsLoading,
  onPostsChange,
  showActions = true,
}: {
  posts: ProfilePost[];
  postsLoading?: boolean;
  onPostsChange?: () => void;
  showActions?: boolean;
}) {
  const currentUser = useAppSelector((state) => state.auth.user);
  const [soldDialogOpen, setSoldDialogOpen] = useState(false);
  const [selectedPostForSold, setSelectedPostForSold] =
    useState<ProfilePost | null>(null);
  const [isMarkingSold, setIsMarkingSold] = useState(false);
  const [conversations, setConversations] = useState<ConversationResponse[]>(
    [],
  );
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState<ParticipantInfo | null>(
    null,
  );

  const handleHidePost = async (e: React.MouseEvent, postId: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await postAPI.hidePost(postId);
      onPostsChange?.();
    } catch (error) {
      console.error("Failed to hide post:", error);
    }
  };

  const handleUnhidePost = async (e: React.MouseEvent, postId: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await postAPI.unhidePost(postId);
      onPostsChange?.();
    } catch (error) {
      console.error("Failed to unhide post:", error);
    }
  };

  const fetchConversations = async () => {
    setConversationsLoading(true);
    try {
      const response = await conversationAPI.getAllConversations(0, 50);
      if (response.status.code === "200" && Array.isArray(response.data)) {
        setConversations(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    } finally {
      setConversationsLoading(false);
    }
  };

  const openSoldDialog = async (e: React.MouseEvent, post: ProfilePost) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedPostForSold(post);
    setSelectedBuyer(null);
    await fetchConversations();
    setSoldDialogOpen(true);
  };

  const handleMarkAsSold = async () => {
    if (!selectedPostForSold || !selectedBuyer) {
      toast.error("Vui lòng chọn người mua");
      return;
    }
    if (isMarkingSold) return;
    setIsMarkingSold(true);
    try {
      await transactionAPI.markAsSold({
        postId: selectedPostForSold.postId,
        buyerId: selectedBuyer.userId,
      });
      setSoldDialogOpen(false);
      setSelectedPostForSold(null);
      setSelectedBuyer(null);
      onPostsChange?.();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.status?.message || "Đánh dấu thất bại",
      );
      setIsMarkingSold(false);
    }
  };

  if (postsLoading) {
    return (
      <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <CardHeader>
          <Skeleton className="mb-1 h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-3 w-64 rounded bg-zinc-200 dark:bg-zinc-800" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 sm:flex-row dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <Skeleton className="h-28 w-full rounded-lg bg-zinc-200 sm:w-44 dark:bg-zinc-800" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-3 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <CardHeader>
          <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
            Danh sách bài đăng
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 no-scrollbar max-h-[410px] overflow-y-auto">
          {posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Không có bài đăng nào
              </p>
            </div>
          ) : (
            posts.map((post) => {
              const firstImage = post.images
                .slice()
                .sort((a, b) => a.sortOrder - b.sortOrder)[0];
              const isVideo = firstImage?.mediaType === "VIDEO";
              const imageSrc = isVideo
                ? firstImage?.thumbnailUrl || firstImage?.objectKey
                : firstImage?.objectKey;
              return (
                <Link key={post.postId} to={`/post/${post.postId}`}>
                  <article className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 transition-all hover:border-zinc-400 hover:bg-zinc-100 sm:flex-row cursor-pointer dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/60">
                    <div className="relative h-28 w-full overflow-hidden rounded-lg border border-zinc-200 sm:w-44 dark:border-zinc-700">
                      {imageSrc ? (
                        <img
                          src={imageSrc}
                          alt={post.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500">
                          <span className="text-xs">Không có ảnh</span>
                        </div>
                      )}
                      {isVideo && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                            <svg
                              className="size-5 text-white"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <p className="line-clamp-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {post.title}
                        </p>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1",
                            post.status === "APPROVED"
                              ? "bg-emerald-500/15 text-emerald-600 ring-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
                              : post.status === "PENDING"
                                ? "bg-amber-500/15 text-amber-600 ring-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30"
                                : post.status === "SOLD"
                                  ? "bg-sky-500/15 text-sky-600 ring-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30"
                                  : post.status === "REJECTED"
                                    ? "bg-rose-500/15 text-rose-600 ring-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30"
                                    : "bg-zinc-500/15 text-zinc-600 ring-zinc-500/30 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-500/30",
                          )}
                        >
                          {getStatusLabel(post.status)}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {post.categoryName}
                        {post.brandName ? ` • ${post.brandName}` : ""} • Tình
                        trạng {post.conditionGrade ?? "N/A"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-end gap-2">
                        <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                          {formatCurrency(post.price)}
                        </p>
                        {post.originalPrice && (
                          <p className="text-xs text-zinc-400 line-through dark:text-zinc-500">
                            {formatCurrency(post.originalPrice)}
                          </p>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        Địa chỉ giao dịch:{" "}
                        {post.address.ward ? `${post.address.ward}, ` : ""}
                        {post.address.district}, {post.address.province}
                      </p>
                      {showActions && post.status === "HIDDEN" ? (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 border-zinc-300 text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            onClick={(e) => handleUnhidePost(e, post.postId)}
                          >
                            <Eye className="size-3" />
                            Hủy ẩn bài
                          </Button>
                        </div>
                      ) : showActions && post.status !== "SOLD" ? (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 border-zinc-700 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                            onClick={(e) => handleHidePost(e, post.postId)}
                          >
                            <EyeOff className="size-3" />
                            Ẩn bài
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 gap-1 border-zinc-700 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                            onClick={(e) => openSoldDialog(e, post)}
                          >
                            <CheckCircle className="size-3" />
                            Đánh dấu đã bán
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </article>
                </Link>
              );
            })
          )}
        </CardContent>
      </Card>

      {showActions && (
        <Dialog open={soldDialogOpen} onOpenChange={setSoldDialogOpen}>
          <DialogContent className="max-w-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="size-5" />
                Xác nhận đánh dấu đã bán
              </DialogTitle>
              <DialogDescription className="text-zinc-600 dark:text-zinc-400">
                Bạn có chắc chắn muốn đánh dấu bài đăng này là đã bán? Hành động
                này không thể hoàn tác.
              </DialogDescription>
            </DialogHeader>
            {selectedPostForSold && (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                <p className="font-medium text-zinc-900 dark:text-zinc-100">
                  {selectedPostForSold.title}
                </p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {formatCurrency(selectedPostForSold.price)}
                </p>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSoldDialogOpen(false)}
                disabled={isMarkingSold}
                className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Hủy
              </Button>
              <Button
                onClick={handleMarkAsSold}
                disabled={isMarkingSold}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {isMarkingSold ? "Đang xử lý..." : "Xác nhận đã bán"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

function AddressSection({
  profileAddress,
  isLoading,
}: {
  profileAddress: ProfileAddress | null;
  isLoading?: boolean;
}) {
  return (
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
          Địa chỉ mặc định
        </CardTitle>
        <CardDescription className="text-zinc-500 dark:text-zinc-500">
          Ánh xạ từ Address
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded bg-zinc-200 dark:bg-zinc-800" />
              <Skeleton className="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <Skeleton className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            <Skeleton className="h-3 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ) : profileAddress ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <MapPin className="size-4 text-zinc-400 dark:text-zinc-500" />
              {profileAddress.province}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {profileAddress.addressLine
                ? `${profileAddress.addressLine}, `
                : ""}
            </p>
          </div>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            Chưa có địa chỉ mặc định.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function MediaSection({ posts }: { posts: ProfilePost[] }) {
  return (
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
          Media gần đây
        </CardTitle>
        <CardDescription className="text-zinc-500 dark:text-zinc-500">
          Ảnh/video từ PostImage
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-2">
        {posts
          .flatMap((post) => post.images)
          .slice(0, 6)
          .map((media) => {
            const isVideo = media.mediaType === "VIDEO";
            const imageSrc = isVideo
              ? media.thumbnailUrl || media.objectKey
              : media.objectKey;
            return (
              <div
                key={media.imageId}
                className="group relative aspect-square overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
              >
                <img
                  src={imageSrc}
                  alt={media.fileName}
                  className="h-full w-full object-cover transition group-hover:scale-105"
                />
                {isVideo && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                      <svg
                        className="size-4 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </CardContent>
    </Card>
  );
}

// User Page versions (without edit button)
function UserProfileOverviewSection({
  currentUser,
  formValues,
  summary,
}: {
  currentUser: User;
  formValues: { avatarUrl: string; fullName: string };
  summary: {
    approved: number;
    sold: number;
    followers: number;
    rating: number;
    reviewCount: number;
  };
}) {
  return (
    <Card className="border border-zinc-200 bg-white py-5 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-linear-to-br dark:from-zinc-900 dark:to-zinc-950 dark:text-zinc-100">
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar className="size-16 border border-zinc-200 dark:border-zinc-700">
            <AvatarImage
              src={formValues.avatarUrl || currentUser.avatarUrl || ""}
              alt={currentUser.fullName}
            />
            <AvatarFallback className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
              {currentUser.fullName?.slice(0, 2).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-500">
                  Hồ sơ người dùng
                </p>
                <h1 className="truncate text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {currentUser.fullName}
                </h1>
              </div>
            </div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {currentUser.bio || "Chưa có giới thiệu"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
                  currentUser.status === "ACTIVE"
                    ? "bg-emerald-500/15 text-emerald-600 ring-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
                    : currentUser.status === "BANNED"
                      ? "bg-rose-500/15 text-rose-600 ring-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30"
                      : "bg-zinc-500/15 text-zinc-600 ring-zinc-500/30 dark:bg-zinc-500/15 dark:text-zinc-300 dark:ring-zinc-500/30",
                )}
              >
                <CheckCircle2 className="size-3.5" />
                {currentUser.status}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-600 ring-1 ring-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30">
                <Star className="size-3.5" />
                {currentUser.trustScore} điểm tin cậy
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:w-[270px]">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <Users className="size-3.5 text-blue-600 dark:text-blue-400" />
              <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                {summary.followers}
              </p>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              Người theo dõi
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <p className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                {summary.approved}
              </p>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              Bài đăng đã duyệt
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <UserCheck className="size-3.5 text-purple-600 dark:text-purple-400" />
              <p className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                {summary.reviewCount}
              </p>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              Lượt đánh giá
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex items-center gap-1">
              <Star className="size-3.5 fill-amber-400 text-amber-600 dark:text-amber-400" />
              <p className="text-lg font-semibold text-amber-600 dark:text-amber-400">
                {summary.rating > 0 ? summary.rating.toFixed(1) : "0.0"}
              </p>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              Điểm đánh giá
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function UserAddressSection({
  profileAddress,
  isLoading,
}: {
  profileAddress: ProfileAddress | null;
  isLoading?: boolean;
}) {
  return (
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
          Địa chỉ giao dịch
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4 rounded bg-zinc-200 dark:bg-zinc-800" />
              <Skeleton className="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <Skeleton className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            <Skeleton className="h-3 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ) : profileAddress ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <MapPin className="size-4 text-zinc-400 dark:text-zinc-500" />
              {profileAddress.province}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {profileAddress.addressLine
                ? `${profileAddress.addressLine}, `
                : ""}
            </p>
          </div>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            Chưa có địa chỉ giao dịch.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function UserMediaSection({ posts }: { posts: ProfilePost[] }) {
  return (
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
          Media gần đây
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-2">
        {posts
          .flatMap((post) => post.images)
          .slice(0, 6)
          .map((media) => {
            const isVideo = media.mediaType === "VIDEO";
            const imageSrc = isVideo
              ? media.thumbnailUrl || media.objectKey
              : media.objectKey;
            return (
              <div
                key={media.imageId}
                className="group relative aspect-square overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
              >
                <img
                  src={imageSrc}
                  alt={media.fileName}
                  className="h-full w-full object-cover transition group-hover:scale-105"
                />
                {isVideo && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                      <svg
                        className="size-4 text-white"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </CardContent>
    </Card>
  );
}

export {
  ProfileOverviewSection,
  AccountInfoSection,
  PostsListSection,
  AddressSection,
  MediaSection,
  UserProfileOverviewSection,
  UserAccountInfoSection,
  UserPostsListSection,
  UserAddressSection,
  UserMediaSection,
};

export type { ProfilePost };
