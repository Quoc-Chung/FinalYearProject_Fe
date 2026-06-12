import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  ShoppingCart,
  Loader2,
  Download,
  TrendingUp,
} from "lucide-react";
import TableAdmin from "../common/table-admin";
import type { CategoryStats } from "../../../api/category/categoryAPI";
import categoryAPI from "../../../api/category/categoryAPI";

const formatNumber = (num: number | undefined | null): string => {
  if (num === undefined || num === null) return "0";
  return num.toLocaleString("vi-VN");
};

const CategoryStatsPage = () => {
  const [data, setData] = useState<CategoryStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await categoryAPI.getCategoryPostStats();
      if (response.status.code === "200" && response.data) {
        setData(response.data as CategoryStats[]);
      }
    } catch (error) {
      console.error("Lỗi khi tải thống kê:", error);
      toast.error("Không thể tải thống kê danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const filteredData = searchText
    ? data.filter(
        (item) =>
          item.categoryName.toLowerCase().includes(searchText.toLowerCase())
      )
    : data;

  const totalPosts = data.reduce((sum, item) => sum + (item.postCount || 0), 0);

  const handleExportCSV = () => {
    const rows = [
      ["Danh mục", "Tổng bài", "Đã duyệt", "Đã bán", "Chờ duyệt", "Tỷ lệ (%)"],
      ...filteredData.map((item) => [
        item.categoryName,
        String(item.postCount || 0),
        String(item.approvedCount || 0),
        String(item.soldCount || 0),
        String(item.pendingCount || 0),
        String(item.percentage || 0),
      ]),
    ];
    const csvContent = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `thong_ke_danh_muc_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Đã xuất file CSV");
  };

  const columns = [
    {
      accessorKey: "categoryName",
      header: "Danh mục",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-200">
            {row.original.categoryName}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "postCount",
      header: "Tổng bài",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-1.5 text-sm text-zinc-700 dark:text-zinc-300">
          <Package className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          {formatNumber(row.original.postCount)}
        </div>
      ),
    },
    {
      accessorKey: "approvedCount",
      header: "Đã duyệt",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span className="text-sm font-medium text-green-600 dark:text-green-400">
            {formatNumber(row.original.approvedCount)}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "soldCount",
      header: "Đã bán",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-1.5">
          <ShoppingCart className="h-4 w-4 text-blue-500" />
          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
            {formatNumber(row.original.soldCount)}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "pendingCount",
      header: "Chờ duyệt",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
            {formatNumber(row.original.pendingCount)}
          </span>
        </div>
      ),
    }
    // },
    // {
    //   accessorKey: "percentage",
    //   header: "Tỷ lệ",
    //   cell: ({ row }: any) => (
    //     <div className="w-full max-w-[120px]">
    //       <div className="flex items-center justify-between mb-1">
    //         <span className="text-xs text-zinc-500 dark:text-zinc-400">
    //           {row.original.percentage?.toFixed(1)}%
    //         </span>
    //       </div>
    //       <div className="h-2 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
    //         <div
    //           className="h-full bg-black dark:bg-white rounded-full transition-all"
    //           style={{ width: `${Math.min(row.original.percentage || 0, 100)}%` }}
    //         />
    //       </div>
    //     </div>
    //   ),
    // },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Thống kê bài viết theo danh mục
          </h1>
          <p className="text-zinc-600 mt-1 font-medium dark:text-zinc-400">
            Theo dõi số lượng bài viết trong từng danh mục
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleExportCSV}
            variant="outline"
            className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Download className="h-4 w-4 mr-2" />
            Xuất CSV
          </Button>
          <Button
            onClick={fetchStats}
            variant="outline"
            className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Làm mới
          </Button>
        </div>
      </div>

      {data.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <Package className="h-4 w-4 text-black dark:text-white" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">
                Tổng bài viết
              </span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(totalPosts)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">
                Đã duyệt
              </span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(
                data.reduce((sum, item) => sum + (item.approvedCount || 0), 0)
              )}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingCart className="h-4 w-4 text-blue-500" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">
                Đã bán
              </span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(
                data.reduce((sum, item) => sum + (item.soldCount || 0), 0)
              )}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-amber-500" />
              <span className="text-xs text-zinc-600 font-medium dark:text-zinc-500">
                Chờ duyệt
              </span>
            </div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatNumber(
                data.reduce((sum, item) => sum + (item.pendingCount || 0), 0)
              )}
            </p>
          </div>
        </div>
      )}

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          <Input
            placeholder="Tìm kiếm danh mục..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="pl-9 bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-black dark:text-white" />
        </div>
      ) : (
        <TableAdmin<CategoryStats>
          columns={columns}
          data={filteredData}
          loading={loading}
          pagination={{
            currentPage: 1,
            totalPages: 1,
            totalRecords: filteredData.length,
            pageSize: filteredData.length,
            onPageChange: () => {},
            onPageSizeChange: () => {},
          }}
          emptyMessage="Không có dữ liệu thống kê"
        />
      )}
    </div>
  );
};

export default CategoryStatsPage;
