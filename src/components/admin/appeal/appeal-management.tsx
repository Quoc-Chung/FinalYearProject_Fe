import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  MessageSquareWarning,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import TableAdmin, { type ActionItem } from "../common/table-admin";
import {
  getAppeals,
  processAppeal,
  type AppealResponse,
  type AppealStatus,
} from "@/api/appeal/appealAPI";
import { cn } from "@/lib/utils";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

const getStatusBadge = (status: AppealStatus) => {
  switch (status) {
    case "PENDING":
      return (
        <Badge className="bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30">
          <Clock className="h-3 w-3 mr-1" />
          Chờ xử lý
        </Badge>
      );
    case "APPROVED":
      return (
        <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Đã duyệt
        </Badge>
      );
    case "REJECTED":
      return (
        <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-600/20 dark:text-red-400 dark:border-red-600/30">
          <XCircle className="h-3 w-3 mr-1" />
          Từ chối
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

export default function AppealManagement() {
  const [appeals, setAppeals] = useState<AppealResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [selectedAppeal, setSelectedAppeal] = useState<AppealResponse | null>(null);
  const [showProcessDialog, setShowProcessDialog] = useState(false);
  const [adminNote, setAdminNote] = useState("");
  const [filterStatus, setFilterStatus] = useState<AppealStatus | "ALL">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchText, setSearchText] = useState("");

  const fetchAppeals = useCallback(async (status?: AppealStatus | "ALL", page = 1) => {
    setLoading(true);
    try {
      const statusParam = status === "ALL" ? undefined : status;
      const response = await getAppeals(statusParam, page, pageSize);
      setAppeals(response.data);
      if (response.page) {
        setTotalRecords(response.page.total_elements);
      }
    } catch (error) {
      console.error("Failed to fetch appeals:", error);
      toast.error("Không thể tải danh sách khiếu nại");
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  useEffect(() => {
    fetchAppeals(filterStatus, currentPage);
  }, [filterStatus, currentPage, fetchAppeals]);

  const handleProcessAppeal = async (decision: AppealStatus) => {
    if (!selectedAppeal) return;

    setProcessing(selectedAppeal.appealId);
    try {
      await processAppeal(selectedAppeal.appealId, decision, adminNote || undefined);
      toast.success(
        decision === "APPROVED"
          ? "Đã chấp nhận khiếu nại. Bài viết sẽ được hiển thị trở lại."
          : "Đã từ chối khiếu nại."
      );
      setShowProcessDialog(false);
      setSelectedAppeal(null);
      setAdminNote("");
      fetchAppeals(filterStatus, currentPage);
    } catch (error) {
      console.error("Failed to process appeal:", error);
      toast.error("Xử lý khiếu nại thất bại");
    } finally {
      setProcessing(null);
    }
  };

  const columns = useMemo<any[]>(() => [
    {
      accessorKey: "post",
      header: "Bài viết",
      size: 250,
      cell: ({ row }: any) => (
        <div className="flex items-center gap-3 w-62.5 min-w-62.5">
          {row.original.postThumbnail ? (
            <img
              src={row.original.postThumbnail}
              alt={row.original.postTitle}
              className="w-12 h-12 rounded-lg object-cover shrink-0 border border-zinc-200 dark:border-zinc-700"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
              <ImageIcon className="h-5 w-5 text-zinc-400" />
            </div>
          )}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-sm text-zinc-900 font-medium line-clamp-2 dark:text-zinc-200 cursor-default">
                  {row.original.postTitle}
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>{row.original.postTitle}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      ),
    },
    {
      accessorKey: "user",
      header: "Người khiếu nại",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            {row.original.user.avatarUrl && (
              <AvatarImage src={row.original.user.avatarUrl} />
            )}
            <AvatarFallback className="text-xs">
              {row.original.user.fullName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm text-zinc-700 dark:text-zinc-300">
            {row.original.user.fullName}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "reason",
      header: "Lý do",
      size: 200,
      cell: ({ row }: any) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="w-37.5 min-w-37.5 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 cursor-default">
                {row.original.reason}
              </p>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p>{row.original.reason}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ row }: any) => getStatusBadge(row.original.status),
    },
    {
      accessorKey: "createdAt",
      header: "Ngày gửi",
      cell: ({ row }: any) => (
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
  ], []);

  const actions = useMemo<ActionItem<AppealResponse>[]>(() => [
    {
      label: "Xem chi tiết",
      onClick: (row) => {
        setSelectedAppeal(row);
        setShowProcessDialog(true);
      },
      icon: <Eye className="h-4 w-4" />,
    },
  ], []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Xử lý khiếu nại
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Quản lý và xử lý các khiếu nại từ người dùng về bài viết bị đánh dấu vi phạm
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
        {[
          { value: "ALL", label: "Tất cả" },
          { value: "PENDING", label: "Chờ xử lý" },
          { value: "APPROVED", label: "Đã duyệt" },
          { value: "REJECTED", label: "Từ chối" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setFilterStatus(tab.value as AppealStatus | "ALL");
              setCurrentPage(1);
            }}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
              filterStatus === tab.value
                ? "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <TableAdmin<AppealResponse>
        columns={columns}
        data={appeals}
        loading={loading}
        minRows={5}
        pagination={{
          currentPage,
          totalPages: Math.ceil(totalRecords / pageSize) || 1,
          totalRecords,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
        }}
        actions={filterStatus === "PENDING" ? actions : undefined}
        emptyMessage="Không có khiếu nại nào"
      />

      {/* Process Dialog */}
      <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <DialogContent className="bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-zinc-900 dark:text-zinc-100">
              Xử lý khiếu nại
            </DialogTitle>
          </DialogHeader>

          {selectedAppeal && (
            <div className="space-y-4">
              {/* Post info */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
                <div className="flex items-center gap-3">
                  {selectedAppeal.postThumbnail ? (
                    <img
                      src={selectedAppeal.postThumbnail}
                      alt={selectedAppeal.postTitle}
                      className="w-16 h-16 rounded-lg object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center">
                      <ImageIcon className="h-6 w-6 text-zinc-400" />
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">Bài viết:</p>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {selectedAppeal.postTitle}
                    </p>
                    <div className="mt-1">
                      {getStatusBadge(selectedAppeal.status)}
                    </div>
                  </div>
                </div>
              </div>

              {/* User info */}
              <div className="flex items-center gap-2">
                <Avatar className="h-10 w-10">
                  {selectedAppeal.user.avatarUrl && (
                    <AvatarImage src={selectedAppeal.user.avatarUrl} />
                  )}
                  <AvatarFallback>
                    {selectedAppeal.user.fullName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {selectedAppeal.user.fullName}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Gửi lúc: {formatDate(selectedAppeal.createdAt)}
                  </p>
                </div>
              </div>

              {/* Reason */}
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  Lý do khiếu nại:
                </p>
                <p className="text-sm text-zinc-700 dark:text-zinc-300">
                  {selectedAppeal.reason}
                </p>
              </div>

              {/* Admin note (if exists) */}
              {selectedAppeal.adminNote && (
                <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Ghi chú admin:
                  </p>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {selectedAppeal.adminNote}
                  </p>
                  {selectedAppeal.processedBy && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Xử lý bởi: {selectedAppeal.processedBy.fullName} •{" "}
                      {selectedAppeal.processedAt && formatDate(selectedAppeal.processedAt)}
                    </p>
                  )}
                </div>
              )}

              {/* Admin note input (only for pending) */}
              {selectedAppeal.status === "PENDING" && (
                <div>
                  <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                    Ghi chú <span className="text-zinc-400 dark:text-zinc-500 font-normal">(tùy chọn)</span>
                  </label>
                  <Textarea
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Nhập ghi chú về quyết định của bạn..."
                    rows={3}
                    className="resize-none bg-white border-zinc-300 text-zinc-800 placeholder:text-zinc-400 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-600"
                  />
                </div>
              )}

              {/* Action buttons (only for pending) */}
              {selectedAppeal.status === "PENDING" && (
                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1 border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    onClick={() => {
                      setShowProcessDialog(false);
                      setSelectedAppeal(null);
                      setAdminNote("");
                    }}
                  >
                    Hủy
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    onClick={() => handleProcessAppeal("REJECTED")}
                    disabled={processing === selectedAppeal.appealId}
                  >
                    {processing === selectedAppeal.appealId ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Vẫn vi phạm"
                    )}
                  </Button>
                  <Button
                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-60"
                    onClick={() => handleProcessAppeal("APPROVED")}
                    disabled={processing === selectedAppeal.appealId}
                  >
                    {processing === selectedAppeal.appealId ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Duyệt bài"
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>





    </div>
  );
}
