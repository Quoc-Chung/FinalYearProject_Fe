import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { reviewUser, type ReviewRequest } from "@/api/user-review/userReviewAPI";
import { toast } from "sonner";

interface ReviewUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userToReview: {
    userId: number;
    fullName: string;
    avatarUrl: string | null;
  } | null;
  transactionId?: number;
  role: "BUYER" | "SELLER";
  postTitle: string;
  onReviewSuccess?: () => void;
}

const REVIEW_TAGS = [
  "Nhiệt tình",
  "Sản phẩm đúng mô tả",
  "Giao hàng nhanh",
  "Giá cả hợp lý",
  "Đóng gói cẩn thận",
  "Tin cậy",
];

export function ReviewUserDialog({
  open,
  onOpenChange,
  userToReview,
  transactionId,
  role,
  postTitle,
  onReviewSuccess,
}: ReviewUserDialogProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (!userToReview || rating === 0) {
      toast.error("Vui lòng chọn số sao đánh giá");
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const request: ReviewRequest = {
        rating,
        comment,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        transactionId,
      };

      await reviewUser(userToReview.userId, request);

      toast.success("Đánh giá thành công!", {
        description: `Cảm ơn bạn đã đánh giá ${userToReview.fullName}`,
      });

      setRating(0);
      setComment("");
      setSelectedTags([]);
      onOpenChange(false);
      onReviewSuccess?.();
    } catch (error) {
      console.error("Review error:", error);
      toast.error("Đánh giá thất bại. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setRating(0);
    setHoverRating(0);
    setComment("");
    setSelectedTags([]);
    onOpenChange(false);
  };

  if (!userToReview) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Star className="size-5 fill-amber-500 text-amber-500" />
            Đánh giá {role === "BUYER" ? "người bán" : "người mua"}
          </DialogTitle>
          <DialogDescription className="text-zinc-600 dark:text-zinc-400">
            Bạn đã hoàn tất giao dịch: <span className="font-medium text-zinc-900 dark:text-zinc-200">"{postTitle}"</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* User info */}
          <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
            <Avatar className="size-12 border border-zinc-200 dark:border-zinc-700">
              <AvatarImage
                src={userToReview.avatarUrl || undefined}
                alt={userToReview.fullName}
              />
              <AvatarFallback>
                {userToReview.fullName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                {userToReview.fullName}
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {role === "BUYER" ? "Người bán" : "Người mua"}
              </p>
            </div>
          </div>

          {/* Star rating */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Đánh giá của bạn <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="rounded p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <Star
                    className={cn(
                      "size-8 transition-colors",
                      (hoverRating || rating) >= star
                        ? "fill-amber-500 text-amber-500"
                        : "fill-transparent text-zinc-300 dark:text-zinc-600"
                    )}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-sm text-amber-600 dark:text-amber-400">
                {rating === 5 && "Tuyệt vời!"}
                {rating === 4 && "Rất tốt"}
                {rating === 3 && "Khá tốt"}
                {rating === 2 && "Cần cải thiện"}
                {rating === 1 && "Không hài lòng"}
              </p>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Đánh dấu (tùy chọn)
            </label>
            <div className="flex flex-wrap gap-2">
              {REVIEW_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={cn(
                    "rounded-full px-3 py-1 text-sm transition-all",
                    selectedTags.includes(tag)
                      ? "bg-emerald-500 text-white"
                      : "border border-zinc-300 text-zinc-600 hover:border-emerald-500 hover:text-emerald-600 dark:border-zinc-600 dark:text-zinc-400 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Nhận xét (tùy chọn)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn..."
              maxLength={500}
              rows={3}
              className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            <p className="text-right text-xs text-zinc-400">
              {comment.length}/500
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Bỏ qua
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || rating === 0}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Đang gửi...
              </>
            ) : (
              <>
                <Star className="mr-2 size-4 fill-white" />
                Gửi đánh giá
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
