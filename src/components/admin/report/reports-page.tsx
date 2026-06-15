import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Search,
  User as UserIcon,
  Mail,
  Users,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ThumbsUp,
  CheckCircle,
  MessageCircle,
  Loader2,
  List,
  Download,
  BarChart3,
  Package,
  Eye,
} from "lucide-react";
import TableAdmin from "../common/table-admin";
import { PostCard } from "@/components/client/post/post-card";
import type { Post } from "@/components/client/post/types";
import {
  getUserReportStats,
  getFullReport,
  getUserPosts,
  getCategoryStats,
  getPostDetail,
  type UserReportStats,
  type UserPostDetail,
  type FullReport,
  type CategoryStats,
} from "@/api/report/reportAPI";

const formatNumber = (num: number | undefined | null): string => {
  if (num === undefined || num === null) return "0";
  return num.toLocaleString("vi-VN");
};

const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatPrice = (price: number | null | undefined): string => {
  if (price === null || price === undefined) return "N/A";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(price);
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "APPROVED":
      return (
        <Badge className="bg-black text-white dark:bg-white dark:text-black">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Đã duyệt
        </Badge>
      );
    case "PENDING":
      return (
        <Badge className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30">
          <Clock className="h-3 w-3 mr-1" />
          Chờ duyệt
        </Badge>
      );
    case "REJECTED":
      return (
        <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-600/20 dark:text-red-400 dark:border-red-600/30">
          <XCircle className="h-3 w-3 mr-1" />
          Từ chối
        </Badge>
      );
    case "SOLD":
      return (
        <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-600/20 dark:text-blue-400 dark:border-blue-600/30">
          <Package className="h-3 w-3 mr-1" />
          Đã bán
        </Badge>
      );
    default:
      return (
        <Badge className="bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-600/20 dark:text-zinc-400 dark:border-zinc-600/30">
          {status}
        </Badge>
      );
  }
};

interface PostDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: UserReportStats | null;
  posts: UserPostDetail[];
  loading: boolean;
  onViewPostCard: (postId: number) => void;
}

const PostDetailDialog = ({
  open,
  onOpenChange,
  user,
  posts,
  loading,
  onViewPostCard,
}: PostDetailDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="bg-white border-zinc-200 text-zinc-900 max-w-[720px]  sm:max-w-[720px]   no-scrollbar  max-h-[85vh] overflow-hidden flex flex-col dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <DialogHeader>
        <DialogTitle className="text-zinc-900 dark:text-zinc-100">
          Danh sách bài đăng của{" "}
          <span className="text-zinc-900 dark:text-zinc-100">{user?.fullName}</span>
        </DialogTitle>
        {user && (
          <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <Mail className="h-3.5 w-3.5" />
              {user.email}
            </span>
            <span className="flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              {user.totalPosts} bài đăng
            </span>
          </div>
        )}
      </DialogHeader>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-black dark:text-white" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 dark:text-zinc-400">
            Người dùng này chưa có bài đăng nào
          </div>
        ) : (
          <div className="space-y-3 pr-1">
            {posts.map((post) => (
              <div
                key={post.postId}
                className="flex items-start gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 hover:bg-zinc-100 transition-colors dark:border-zinc-800 dark:bg-zinc-800/30 dark:hover:bg-zinc-800/60"
              >
                {post.thumbnailUrl ? (
                  <img
                    src={post.thumbnailUrl}
                    alt={post.title}
                    className="h-20 w-20 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0 dark:bg-zinc-800">
                    <FileText className="h-8 w-8 text-zinc-400 dark:text-zinc-600" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-900 line-clamp-1 dark:text-zinc-200">
                        {post.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {post.categoryName}
                          {post.brandName && ` · ${post.brandName}`}
                          {post.conditionGrade && ` · ${post.conditionGrade}`}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1 dark:text-zinc-400">
                        {formatDate(post.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-sm font-semibold text-black dark:text-white">
                        {formatPrice(post.price)}
                      </span>
                      {getStatusBadge(post.status)}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {formatNumber(post.reactionCount)} cảm xúc
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <MessageCircle className="h-3.5 w-3.5" />
                      {formatNumber(post.commentCount)} bình luận
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      onClick={() => onViewPostCard(post.postId)}
                      className="flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Xem chi tiết
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DialogContent>
  </Dialog>
);

interface PostCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: Post | null;
  hidden_button_mat: boolean;
  loading: boolean;
}

const PostCardDialog = ({ open, onOpenChange, post, loading }: PostCardDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="bg-white border-zinc-200 text-zinc-900 max-w-3xl max-h-[85vh] overflow-hidden p-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-black dark:text-white" />
        </div>
      ) : post ? (
        <PostCard post={post} hidden_button_mat={true} />
      ) : (
        <div className="flex items-center justify-center h-64 text-zinc-500 dark:text-zinc-400">
          Không có dữ liệu bài đăng
        </div>
      )}
    </DialogContent>
  </Dialog>
);

interface ExportStatsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: FullReport | null;
  users: UserReportStats[];
  categoryStats: CategoryStatsData[];
  loading: boolean;
}

interface CategoryStatsData {
  categoryId: number;
  categoryName: string;
  postCount: number;
  approvedCount: number;
  soldCount: number;
  pendingCount: number;
  percentage: number;
}

const ExportStatsDialog = ({
  open,
  onOpenChange,
  report,
  users,
  categoryStats,
  loading,
}: ExportStatsDialogProps) => {
  const [exporting, setExporting] = useState(false);

  if (!report) return null;

  const exportFullReport = async () => {
    setExporting(true);
    try {
      const postStatusLabels: Record<string, string> = {
        PENDING: "Chờ duyệt",
        APPROVED: "Đã duyệt",
        REJECTED: "Từ chối",
        SOLD: "Đã bán",
        HIDDEN: "Ẩn",
        VIOLATION: "Vi phạm",
      };

      const userStatusLabels: Record<string, string> = {
        ACTIVE: "Hoạt động",
        INACTIVE: "Không hoạt động",
        BANNED: "Bị cấm",
        DELETED: "Đã xóa",
      };

      const rows: string[][] = [
        ["TECH CYCLE - BÁO CÁO THỐNG KÊ HỆ THỐNG"],
        ["Ngày xuất:", new Date().toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })],
        [],
        ["═══ TỔNG QUAN HỆ THỐNG ═══"],
        ["STT", "Chỉ tiêu", "Số lượng"],
        [String(1), "Tổng người dùng", String(report.totalUsers)],
        [String(2), "Tổng bài đăng", String(report.totalPosts)],
        [String(3), "Tổng bình luận", String(report.totalComments)],
        [String(4), "Tổng cảm xúc", String(report.totalReactions)],
        [String(5), "Tổng theo dõi", String(report.totalFollowers)],
        [],
        ["═══ TÌNH TRẠNG BÀI ĐĂNG ═══"],
        ["STT", "Trạng thái", "Số lượng", "Tỷ lệ (%)"],
        ...Object.entries(report.postStatusSummary).map(([key, value], idx) => [
          String(idx + 1),
          postStatusLabels[key] || key,
          String(value),
          ((value / report.totalPosts) * 100).toFixed(1) + "%",
        ]),
        [],
        ["═══ TÌNH TRẠNG NGƯỜI DÙNG ═══"],
        ["STT", "Trạng thái", "Số lượng", "Tỷ lệ (%)"],
        ...Object.entries(report.userStatusSummary).map(([key, value], idx) => [
          String(idx + 1),
          userStatusLabels[key] || key,
          String(value),
          ((value / report.totalUsers) * 100).toFixed(1) + "%",
        ]),
        [],
        ["═══ THỐNG KÊ THEO DANH MỤC SẢN PHẨM ═══"],
        ["STT", "Danh mục", "Tổng bài", "Đã duyệt", "Đã bán", "Chờ duyệt", "Tỷ lệ (%)"],
        ...categoryStats.map((cat, idx) => [
          String(idx + 1),
          cat.categoryName,
          String(cat.postCount),
          String(cat.approvedCount),
          String(cat.soldCount),
          String(cat.pendingCount),
          cat.percentage.toFixed(1) + "%",
        ]),
        [],
        ["═══ THỐNG KÊ NGƯỜI DÙNG ═══"],
        ["STT", "Họ tên", "Email", "Tổng bài", "Đã duyệt", "Bị từ chối", "Chờ duyệt", "Người theo dõi", "Đang theo dõi"],
        ...users.map((u, idx) => [
          String(idx + 1),
          u.fullName,
          u.email,
          String(u.totalPosts),
          String(u.approvedPosts),
          String(u.rejectedPosts),
          String(u.pendingPosts),
          String(u.followerCount),
          String(u.followingCount),
        ]),
      ];

      const csv = rows.map((r) => r.join(",")).join("\n");
      const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bao_cao_techcycle_${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Đã xuất báo cáo thống kê hệ thống thành công!");
      onOpenChange(false);
    } catch (error) {
      console.error("Lỗi khi xuất báo cáo:", error);
      toast.error("Không thể xuất báo cáo");
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-zinc-200 sm:max-w-md max-w-md text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-zinc-900 dark:text-zinc-100">
          Xuất báo cáo thống kê
        </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-zinc-600 dark:text-zinc-400 text-center">
            Bạn có chắc chắn muốn xuất báo cáo thống kê hệ thống không?
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={exporting}
            className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Hủy
          </Button>
          <Button
            onClick={exportFullReport}
            disabled={exporting || loading}
            className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {exporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Đang xuất...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Xuất báo cáo
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const StatItem = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) => (
  <div className="flex items-center gap-2">
    <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-700/50">
      <Icon className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
    </div>
    <div>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">{value}</p>
    </div>
  </div>
);

const ReportsPage = () => {
  const [data, setData] = useState<UserReportStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalRecords, setTotalRecords] = useState(0);

  const [fullReport, setFullReport] = useState<FullReport | null>(null);
  const [categoryStats, setCategoryStats] = useState<CategoryStatsData[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);

  const [postDialogOpen, setPostDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserReportStats | null>(null);
  const [userPosts, setUserPosts] = useState<UserPostDetail[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);

  const [postCardDialogOpen, setPostCardDialogOpen] = useState(false);
  const [selectedPostCard, setSelectedPostCard] = useState<Post | null>(null);
  const [loadingPostCard, setLoadingPostCard] = useState(false);

  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getUserReportStats(debouncedSearch, page, pageSize);
      if (response.data) {
        setData(response.data);
        if (response.page) {
          setTotalRecords(response.page.total_elements);
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải người dùng:", error);
      toast.error("Không thể tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch]);

  const fetchFullReport = useCallback(async () => {
    setLoadingReport(true);
    try {
      const response = await getFullReport();
      if (response.status.code === "200" && response.data) {
        const data = response.data as unknown;
        if (Array.isArray(data) && data.length > 0) {
          setFullReport(data[0] as FullReport);
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải báo cáo:", error);
    } finally {
      setLoadingReport(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchFullReport();
  }, [fetchFullReport]);

  const fetchCategoryStats = useCallback(async () => {
    try {
      const response = await getCategoryStats();
      if (response.status.code === "200" && response.data) {
        setCategoryStats(response.data as unknown as CategoryStatsData[]);
      }
    } catch (error) {
      console.error("Lỗi khi tải thống kê danh mục:", error);
    }
  }, []);

  useEffect(() => {
    fetchCategoryStats();
  }, [fetchCategoryStats]);

  const handleViewPosts = async (user: UserReportStats) => {
    setSelectedUser(user);
    setPostDialogOpen(true);
    setLoadingPosts(true);
    setUserPosts([]);
    try {
      const response = await getUserPosts(user.userId);
      if (response.status.code === "200" && response.data) {
        const d = response.data as unknown;
        setUserPosts(Array.isArray(d) ? (d as UserPostDetail[]) : []);
      }
    } catch (error) {
      console.error("Lỗi khi tải bài đăng:", error);
      toast.error("Không thể tải danh sách bài đăng");
    } finally {
      setLoadingPosts(false);
    }
  };

  const handleViewPostCard = async (postId: number) => {
    setLoadingPostCard(true);
    setSelectedPostCard(null);
    setPostCardDialogOpen(true);
    try {
      const res = await getPostDetail(postId);
      if (res.status?.code === "200" && res.data && res.data.length > 0) {
        const apiPost = res.data[0];
        const mappedPost: Post = {
          id: apiPost.postId,
          community: apiPost.author.fullName,
          author: apiPost.author.fullName,
          authorInfo: apiPost.author,
          time: formatDate(apiPost.approvedAt ?? apiPost.createdAt),
          title: apiPost.title,
          price: formatPrice(apiPost.price),
          oldPrice: apiPost.originalPrice > apiPost.price ? formatPrice(apiPost.originalPrice) : "",
          location: apiPost.address.fullAddress,
          city: apiPost.address.city,
          likes: apiPost.reactionCount ?? 0,
          likesCount: apiPost.reactionCount ?? 0,
          reactionCount: apiPost.reactionCount,
          comments: apiPost.commentCount ?? 0,
          commentCount: apiPost.commentCount,
          shares: 0,
          tags: apiPost.tags || [],
          conditionBadges: [apiPost.conditionGrade],
          description: apiPost.description,
          avatarSrc: apiPost.author.avatarUrl || undefined,
          avatarFallback: apiPost.author.fullName.slice(0, 2).toUpperCase(),
          images: (apiPost.images || []).map((img: any) => ({
            publicUrl: img.publicUrl,
            thumbnailUrl: img.thumbnailUrl,
            sortOrder: img.sortOrder,
            mediaType: img.mediaType,
          })),
          apiStatus: apiPost.status,
          listingStatus: apiPost.status === "APPROVED" ? "active" : apiPost.status === "SOLD" ? "sold" : "hidden",
        };
        setSelectedPostCard(mappedPost);
      }
    } catch (error) {
      console.error("Lỗi khi tải chi tiết bài đăng:", error);
      toast.error("Không thể tải chi tiết bài đăng");
    } finally {
      setLoadingPostCard(false);
    }
  };

  const handleExportUserReport = (user: UserReportStats) => {
    const rows: string[][] = [
      ["Báo cáo người dùng - TechCycle"],
      ["Họ tên:", user.fullName],
      ["Email:", user.email],
      ["Ngày xuất:", new Date().toLocaleString("vi-VN")],
      [],
      ["THÔNG TIN THỐNG KÊ"],
      ["Tổng bài đăng", String(user.totalPosts)],
      ["Bài đăng được duyệt", String(user.approvedPosts)],
      ["Bài đăng bị từ chối", String(user.rejectedPosts)],
      ["Bài đăng chờ duyệt", String(user.pendingPosts)],
      ["Số người theo dõi", String(user.followerCount)],
      ["Số người đang theo dõi", String(user.followingCount)],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bao_cao_${user.fullName.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Đã xuất báo cáo người dùng");
  };

  const columns = useMemo<any[]>(() => [
    {
      accessorKey: "userId",
      header: "Mã",
      cell: ({ row }: any) => (
        <span className="text-zinc-500 text-xs dark:text-zinc-400">#{row.original.userId}</span>
      ),
    },
    {
      accessorKey: "user",
      header: "Người dùng",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center overflow-hidden border border-zinc-200 shrink-0 dark:bg-zinc-800 dark:border-zinc-700">
            {row.original.avatarUrl ? (
              <img
                src={row.original.avatarUrl}
                alt={row.original.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="h-5 w-5 text-zinc-400 dark:text-zinc-500" />
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-zinc-900 text-sm font-medium truncate dark:text-zinc-200">
              {row.original.fullName}
            </span>
            <span className="text-xs text-zinc-500 truncate dark:text-zinc-400">
              {row.original.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "followerCount",
      header: "Người theo dõi",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-1.5 text-sm text-zinc-700 dark:text-zinc-300">
          <Users className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          {formatNumber(row.original.followerCount)}
        </div>
      ),
    },
    {
      accessorKey: "totalPosts",
      header: "Số bài đăng",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-1.5 text-sm text-zinc-700 dark:text-zinc-300">
          <FileText className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          {formatNumber(row.original.totalPosts)}
        </div>
      ),
    },
    {
      accessorKey: "approvedPosts",
        header: "Đã duyệt",
        cell: ({ row }: any) => (
          <span className="text-sm text-black font-medium dark:text-white">
            {formatNumber(row.original.approvedPosts)}
          </span>
      ),
    },
    {
      accessorKey: "rejectedPosts",
      header: "Bị từ chối",
      cell: ({ row }: any) => (
        <span className="text-sm text-red-600 font-medium dark:text-red-400">
          {formatNumber(row.original.rejectedPosts)}
        </span>
      ),
    },
    {
      accessorKey: "pendingPosts",
      header: "Chờ duyệt",
      cell: ({ row }: any) => (
        <span className="text-sm text-amber-600 font-medium dark:text-amber-400">
          {formatNumber(row.original.pendingPosts)}
        </span>
      ),
    },
  ], []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Xuất báo cáo</h1>
          <p className="text-zinc-600 mt-1 font-medium dark:text-zinc-400">
            Thống kê người dùng, bài đăng và xuất báo cáo
          </p>
        </div>
          <Button
            onClick={() => setExportDialogOpen(true)}
            className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
          >
          Xuất báo cáo thống kê
        </Button>
      </div>

      {fullReport && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-4 w-4 text-blue-500 dark:text-blue-400" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">Người dùng</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(fullReport.totalUsers)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-black dark:text-white" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">Bài đăng</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(fullReport.totalPosts)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-4 w-4 text-black dark:text-white" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">Đã duyệt</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(fullReport.postStatusSummary?.APPROVED || 0)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <XCircle className="h-4 w-4 text-red-500 dark:text-red-400" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">Từ chối</span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(fullReport.postStatusSummary?.REJECTED || 0)}
            </p>
          </div>
        </div>
      )}

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          <Input
            placeholder="Tìm kiếm theo tên, email..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="pl-9 bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      <TableAdmin<UserReportStats>
        columns={columns}
        data={data}
        loading={loading}
        pagination={{
          currentPage: page,
          totalPages: Math.ceil(totalRecords / pageSize) || 1,
          totalRecords,
          pageSize,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        actions={[
          {
            label: "Xem bài đăng",
            onClick: handleViewPosts,
            icon: <List className="h-4 w-4" />,
          },
          {
            label: "Xuất báo cáo",
            onClick: handleExportUserReport,
            icon: <Download className="h-4 w-4" />,
          },
        ]}
        emptyMessage="Không có người dùng nào"
      />

      <PostDetailDialog
        open={postDialogOpen}
        onOpenChange={setPostDialogOpen}
        user={selectedUser}
        posts={userPosts}
        loading={loadingPosts}
        onViewPostCard={handleViewPostCard}
      />

      <PostCardDialog
        open={postCardDialogOpen}
        onOpenChange={setPostCardDialogOpen}
        post={selectedPostCard}
        loading={loadingPostCard}
        hidden_button_mat={true}
      />

      <ExportStatsDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        report={fullReport}
        users={data}
        categoryStats={categoryStats}
        loading={loading}
      />
    </div>
  );
};

export default ReportsPage;
