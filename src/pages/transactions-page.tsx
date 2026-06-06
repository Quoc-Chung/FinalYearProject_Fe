import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Star, MessageSquare, Check, Loader2, User, ShoppingBag, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import transactionAPI from "@/api/transaction/transactionAPI";
import type { TransactionResponse } from "@/api/transaction/transactionAPI";
import { reviewUser } from "@/api/user-review/userReviewAPI";
import type { UserSummary } from "@/api/user-review/userReviewAPI";
import { useAppSelector } from "@/store";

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

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partner: UserSummary | null;
  transaction: TransactionResponse | null;
  onSuccess: () => void;
}

function ReviewDialog({ open, onOpenChange, partner, transaction, onSuccess }: ReviewDialogProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = async () => {
    if (!partner) return;
    setLoading(true);
    try {
      await reviewUser(partner.userId, {
        rating,
        comment,
        tags: [],
      });
      toast.success("Đánh giá thành công!");
      onOpenChange(false);
      setComment("");
      setRating(5);
      onSuccess();
    } catch {
      toast.error("Không thể gửi đánh giá");
    } finally {
      setLoading(false);
    }
  };

  if (!partner) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="size-5 text-amber-500" />
            Đánh giá {partner.fullName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Đánh giá giao dịch: <span className="font-medium">{transaction?.postTitle}</span>
          </p>

          {/* Rating stars */}
          <div className="space-y-2">
            <Label>Điểm đánh giá</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`size-7 transition-colors ${
                      star <= (hoverRating || rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-zinc-300 dark:text-zinc-600"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-500">
              {rating === 5 ? "Tuyệt vời" : rating === 4 ? "Tốt" : rating === 3 ? "Bình thường" : rating === 2 ? "Chưa tốt" : "Rất kém"}
            </p>
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label>Nhận xét (tùy chọn)</Label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm giao dịch của bạn..."
              rows={3}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={loading} className="bg-amber-500 hover:bg-amber-600">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Đang gửi...
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Gửi đánh giá
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function TransactionsPage() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [tab, setTab] = useState<"all" | "buying" | "selling">("all");
  const [reviewDialog, setReviewDialog] = useState<{
    open: boolean;
    partner: UserSummary | null;
    transaction: TransactionResponse | null;
  }>({ open: false, partner: null, transaction: null });

  const fetchTransactions = useCallback(async (pageNum: number, reset = false) => {
    try {
      const res = await transactionAPI.getMyTransactions(pageNum, 20);
      if (res.status.code === "200") {
        const newData = res.data || [];
        setTransactions((prev) => reset ? newData : [...prev, ...newData]);
        setHasMore(res.page ? res.page.has_next : false);
      }
    } catch {
      toast.error("Không thể tải danh sách giao dịch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchTransactions(0, true);
  }, [fetchTransactions]);

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchTransactions(nextPage);
    }
  };

  const getPartner = (tx: TransactionResponse): UserSummary => {
    const isSeller = tx.sellerId === user?.userId;
    return {
      userId: isSeller ? tx.buyerId : tx.sellerId,
      fullName: isSeller ? tx.buyerName : tx.sellerName,
      avatarUrl: null,
    };
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (tab === "buying") return tx.buyerId === user?.userId;
    if (tab === "selling") return tx.sellerId === user?.userId;
    return true;
  });

  const openReviewDialog = (tx: TransactionResponse) => {
    const partner = getPartner(tx);
    setReviewDialog({ open: true, partner, transaction: tx });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090b]">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 py-4 backdrop-blur dark:border-zinc-800 dark:bg-[#09090b]/95">
          <button
            onClick={() => navigate(-1)}
            className="flex size-9 items-center justify-center rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="size-5" />
          </button>
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">Giao dịch của tôi</h1>
        </div>

        {/* Tabs */}
        <div className="border-b border-zinc-200 px-4 dark:border-zinc-800">
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList className="h-auto gap-4 bg-transparent p-0">
              {[
                { value: "all", label: "Tất cả" },
                { value: "buying", label: "Đã mua" },
                { value: "selling", label: "Đã bán" },
              ].map((t) => (
                <TabsTrigger
                  key={t.value}
                  value={t.value}
                  className="data-[state=active]:border-b-2 data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:text-black rounded-none px-1 pb-3 pt-4 dark:data-[state=active]:border-white dark:data-[state=active]:text-white"
                >
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Content */}
        <div className="p-4">
          {loading && transactions.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="size-8 animate-spin text-zinc-400" />
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500 dark:text-zinc-400">
              <ShoppingBag className="mb-4 size-16 opacity-20" />
              <p className="text-lg font-medium">Chưa có giao dịch nào</p>
              <p className="mt-1 text-sm">Các giao dịch hoàn tất sẽ hiển thị ở đây</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((tx) => {
                const isSeller = tx.sellerId === user?.userId;
                const partner = getPartner(tx);
                const canReview = tx.canReview;
                const daysSince = Math.floor(
                  (Date.now() - new Date(tx.createdAt).getTime()) / (1000 * 60 * 60 * 24)
                );
                const withinReviewWindow = daysSince <= 30;

                return (
                  <div
                    key={tx.transactionId}
                    className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    {/* Header */}
                    <div className="flex items-start gap-3">
                      <Avatar className="size-12">
                        <AvatarImage src={undefined} />
                        <AvatarFallback className="bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400">
                          {partner.fullName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100">{partner.fullName}</p>
                          {isSeller ? (
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-600 dark:bg-blue-900 dark:text-blue-400">
                              Người mua
                            </span>
                          ) : (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400">
                              Người bán
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-zinc-500">ID giao dịch: #{tx.transactionId}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{fmtPrice(tx.price)}</p>
                        <p className="text-xs text-zinc-500">{fmtDate(tx.createdAt)}</p>
                      </div>
                    </div>

                    {/* Post info */}
                    <div className="mt-3 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/50">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{tx.postTitle}</p>
                      {tx.thumbnailUrl && (
                        <img
                          src={tx.thumbnailUrl}
                          alt={tx.postTitle}
                          className="mt-2 h-16 w-16 rounded-lg object-cover"
                        />
                      )}
                    </div>

                    {/* Review status */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {isSeller ? (
                          tx.sellerReviewed ? (
                            <div className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
                              <BadgeCheck className="size-4" />
                              Đã đánh giá
                            </div>
                          ) : withinReviewWindow ? (
                            <div className="flex items-center gap-1 text-sm text-zinc-500">
                              <Star className="size-4" />
                              Chưa đánh giá
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-sm text-zinc-400">
                              <Star className="size-4" />
                              Hết hạn đánh giá
                            </div>
                          )
                        ) : tx.buyerReviewed ? (
                          <div className="flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-400">
                            <BadgeCheck className="size-4" />
                            Đã đánh giá
                          </div>
                        ) : withinReviewWindow ? (
                          <div className="flex items-center gap-1 text-sm text-zinc-500">
                            <Star className="size-4" />
                            Chưa đánh giá
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-sm text-zinc-400">
                            <Star className="size-4" />
                            Hết hạn đánh giá
                          </div>
                        )}
                      </div>

                      {canReview && withinReviewWindow && (
                        <Button
                          size="sm"
                          onClick={() => openReviewDialog(tx)}
                          className="bg-amber-500 hover:bg-amber-600"
                        >
                          <Star className="mr-1.5 size-4" />
                          Đánh giá ngay
                        </Button>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => navigate(`/user/${partner.userId}`)}
                      >
                        <User className="mr-1.5 size-4" />
                        Xem hồ sơ
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => navigate(`/messages?user=${partner.userId}`)}
                      >
                        <MessageSquare className="mr-1.5 size-4" />
                        Nhắn tin
                      </Button>
                    </div>
                  </div>
                );
              })}

              {/* Load more */}
              {hasMore && (
                <div className="flex justify-center pt-4">
                  <Button variant="outline" onClick={handleLoadMore} disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Đang tải...
                      </>
                    ) : (
                      "Tải thêm"
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Review Dialog */}
      <ReviewDialog
        open={reviewDialog.open}
        onOpenChange={(open) => setReviewDialog((prev) => ({ ...prev, open }))}
        partner={reviewDialog.partner}
        transaction={reviewDialog.transaction}
        onSuccess={() => fetchTransactions(0, true)}
      />
    </div>
  );
}
