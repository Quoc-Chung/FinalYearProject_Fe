import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  Search,
  ShieldAlert,
} from "lucide-react";
import TableAdmin from "@/components/admin/common/table-admin";
import {
  getAdminReports,
  resolvePostReports,
  type ReportItem,
  type ReportStatus,
} from "@/api/report/reportAPI";

const REPORT_STATUS_OPTIONS: { label: string; value: "ALL" | ReportStatus }[] = [
  { label: "Tất cả", value: "ALL" },
  { label: "Chờ xử lý", value: "PENDING" },
  { label: "Xác nhận vi phạm", value: "APPROVED" },
  { label: "Không vi phạm", value: "REJECTED" },
];

const reportStatusMeta: Record<ReportStatus, { label: string; className: string; icon: any }> = {
  PENDING: {
    label: "Chờ xử lý",
    className:
      "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30",
    icon: <Clock3 className="h-3.5 w-3.5" />,
  },
  APPROVED: {
    label: "Đã xác nhận vi phạm",
    className:
      "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/30",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
  },
  REJECTED: {
    label: "Không vi phạm",
    className:
      "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const mapReasonLabel = (reason?: string | null) => {
  switch (reason) {
    case "SPAM":
      return "Spam / quảng cáo";
    case "FAKE":
      return "Hàng giả / lừa đảo";
    case "INAPPROPRIATE":
      return "Nội dung không phù hợp";
    case "PROHIBITED":
      return "Hàng cấm / bị hạn chế";
    case "OTHER":
      return "Lý do khác";
    default:
      return reason || "Không xác định";
  }
};

const getInitials = (fullName?: string | null) => {
  if (!fullName) return "AD";
  return fullName
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

interface ResolveReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: ReportItem | null;
  resolving: boolean;
  onResolve: (isViolation: boolean) => Promise<void>;
}

function ResolveReportDialog({
  open,
  onOpenChange,
  report,
  resolving,
  onResolve,
}: ResolveReportDialogProps) {
  if (!report) return null;

  const statusMeta = reportStatusMeta[report.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className=" sm:max-w-2xl max-w-2xl border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <ShieldAlert className="h-5 w-5 text-black dark:text-white" />
            Xử lý báo cáo bài viết
          </DialogTitle>
          <DialogDescription>
            Kiểm tra nội dung báo cáo và chọn phương án xử lý phù hợp cho bài viết.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Bài viết bị báo cáo
                </p>
                <h3 className="mt-1 text-base font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2">
                  {report.postTitle}
                </h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Mã bài viết: #{report.postId}</p>
              </div>

              <Badge className={`flex items-center gap-1.5 border shrink-0 ${statusMeta.className}`}>
                {statusMeta.icon}
                {statusMeta.label}
              </Badge>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Lý do báo cáo
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {mapReasonLabel(report.reason)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Mô tả chi tiết
                </p>
                <Textarea
                  value={report.description?.trim() || "Người dùng không để lại mô tả chi tiết."}
                  readOnly
                  className="mt-1 h-24 resize-none border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Người báo cáo
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <Avatar className="h-10 w-10 border border-zinc-200 dark:border-zinc-700 shrink-0">
                    <AvatarImage src={report.reporter.avatarUrl ?? undefined} alt={report.reporter.fullName} />
                    <AvatarFallback>{getInitials(report.reporter.fullName)}</AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                      {report.reporter.fullName}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">ID: #{report.reporter.userId}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                  Thời điểm gửi báo cáo
                </p>
                <p className="mt-1 text-sm text-zinc-900 dark:text-zinc-100">{formatDate(report.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={resolving}>
            Đóng
          </Button>

          {report.status === "PENDING" && (
            <>
              <Button
                variant="outline"
                className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                disabled={resolving}
                onClick={() => void onResolve(false)}
              >
                {resolving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                Không vi phạm
              </Button>

              <Button
                className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
                disabled={resolving}
                onClick={() => void onResolve(true)}
              >
                {resolving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <AlertTriangle className="mr-2 h-4 w-4" />}
                Xác nhận vi phạm
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminResolveReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ReportStatus>("PENDING");
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAdminReports(statusFilter === "ALL" ? undefined : statusFilter, page, pageSize);
      setReports(response.data ?? []);
      setTotalPages(response.page?.total_pages ?? 1);
      setTotalRecords(response.page?.total_elements ?? response.data.length ?? 0);
    } catch (error) {
      console.error(error);
      toast.error("Không thể tải danh sách báo cáo bài viết");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, statusFilter]);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  const filteredReports = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    if (!normalizedKeyword) return reports;

    return reports.filter((report) => {
      const haystacks = [
        String(report.reportId),
        String(report.postId),
        report.postTitle,
        report.reason,
        report.description ?? "",
        report.reporter.fullName,
      ];

      return haystacks.some((item) => item.toLowerCase().includes(normalizedKeyword));
    });
  }, [keyword, reports]);

  const pendingCount = useMemo(
    () => reports.filter((report) => report.status === "PENDING").length,
    [reports]
  );

  const columns = useMemo<ColumnDef<ReportItem>[]>(
    () => [
      {
        accessorKey: "reportId",
        header: "Mã BC",
        cell: ({ row }) => <span className="font-medium">#{row.original.reportId}</span>,
      },
      {
        accessorKey: "postTitle",
        header: "Bài viết",
        cell: ({ row }) => {
          const report = row.original;
          return (
            <div className="max-w-[320px]">
              <p className="line-clamp-2 font-medium text-zinc-900 dark:text-zinc-100">{report.postTitle}</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Post ID: #{report.postId}</p>
            </div>
          );
        },
      },
      {
        accessorKey: "reporter",
        header: "Người báo cáo",
        cell: ({ row }) => {
          const reporter = row.original.reporter;
          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage src={reporter.avatarUrl ?? undefined} alt={reporter.fullName} />
                <AvatarFallback>{getInitials(reporter.fullName)}</AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">{reporter.fullName}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">User #{reporter.userId}</p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "reason",
        header: "Lý do",
        cell: ({ row }) => (
          <div className="max-w-[220px]">
            <p className="font-medium text-zinc-900 dark:text-zinc-100">{mapReasonLabel(row.original.reason)}</p>
            <p className="mt-1 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
              {row.original.description?.trim() || "Không có mô tả thêm"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => {
          const meta = reportStatusMeta[row.original.status];
          return (
            <Badge className={`flex w-fit items-center gap-1.5 border ${meta.className}`}>
              {meta.icon}
              {meta.label}
            </Badge>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => (
          <span className="text-sm text-zinc-600 dark:text-zinc-400">{formatDate(row.original.createdAt)}</span>
        ),
      },
    ],
    []
  );

  const openResolveDialog = (report: ReportItem) => {
    setSelectedReport(report);
    setDialogOpen(true);
  };

  const handleResolve = async (isViolation: boolean) => {
    if (!selectedReport) return;

    try {
      setResolving(true);
      await resolvePostReports(selectedReport.postId, isViolation);
      toast.success(
        isViolation
          ? "Đã xác nhận bài viết vi phạm và đóng báo cáo"
          : "Đã xác nhận bài viết không vi phạm và mở lại bài viết"
      );
      setDialogOpen(false);
      setSelectedReport(null);
      await fetchReports();
    } catch (error) {
      console.error(error);
      toast.error("Xử lý báo cáo thất bại. Vui lòng thử lại.");
    } finally {
      setResolving(false);
    }
  };

  const handleSearchSubmit = () => {
    setKeyword(searchInput.trim());
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              Quản lý báo cáo bài viết
            </div>

            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Xử lý báo cáo từ người dùng
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
                Theo dõi các bài viết bị báo cáo, xem lý do chi tiết và đưa ra quyết định hợp lý cho từng trường hợp.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[320px]">
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Báo cáo đang hiển thị
              </p>
              <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{filteredReports.length}</p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/70 dark:bg-amber-950/20">
              <p className="text-xs font-medium uppercase tracking-wide text-amber-700 dark:text-amber-300">
                Chờ xử lý trong trang hiện tại
              </p>
              <p className="mt-2 text-2xl font-semibold text-amber-800 dark:text-amber-200">{pendingCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSearchSubmit();
                  }
                }}
                placeholder="Tìm theo tiêu đề bài viết, mã bài, lý do..."
                className="pl-9 pr-4"
              />
            </div>

            <Button onClick={handleSearchSubmit} size="sm" className="shrink-0">
              <Search className="mr-2 h-4 w-4" />
              Tìm kiếm
            </Button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide no-scrollbar">
            {REPORT_STATUS_OPTIONS.map((option) => {
              const active = option.value === statusFilter;
              return (
                <Button
                  key={option.value}
                  variant={active ? "default" : "outline"}
                  size="sm"
                  className={active ? "bg-black text-white dark:bg-white dark:text-black shrink-0" : "shrink-0"}
                  onClick={() => {
                    setStatusFilter(option.value);
                    setPage(1);
                  }}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <TableAdmin
            columns={columns}
            data={filteredReports}
            loading={loading}
            emptyMessage="Không có báo cáo bài viết phù hợp"
            pagination={{
              currentPage: page,
              totalPages: Math.max(totalPages, 1),
              pageSize: pageSize,
              totalRecords: totalRecords,
              onPageChange: setPage,
              onPageSizeChange: (size) => {
                setPageSize(size);
                setPage(1);
              },
            }}
            actions={[
              {
                label: "Xem và xử lý",
                icon: <Eye className="h-4 w-4" />,
                onClick: openResolveDialog,
              },
            ]}
          />
        </div>
      </div>

      <ResolveReportDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setSelectedReport(null);
          }
        }}
        report={selectedReport}
        resolving={resolving}
        onResolve={handleResolve}
      />
    </div>
  );
}
