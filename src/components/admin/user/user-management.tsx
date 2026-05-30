"use client";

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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Search,
  User as UserIcon,
  Phone,
  Calendar,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import TableAdmin from "../common/table-admin";
import {
  searchUsers,
  updateUserStatus,
  type SearchUserRequest,
  type UpdateUserStatusRequest,
} from "@/api/user/userAPI";
import type { User } from "@/types/auth";

// ============== INTERFACES ==============
interface BanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onConfirm: (userId: number, reason: string) => Promise<void>;
  loading?: boolean;
}

interface FilterUserProps {
  searchText: string;
  onSearchChange: (value: string) => void;
}

// ============== FILTER USER ==============
const FilterUser = ({ searchText, onSearchChange }: FilterUserProps) => {
  return (
    <div className="mb-6">
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
        <Input
          placeholder="Tìm kiếm theo tên, email, số điện thoại..."
          value={searchText}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-500"
        />
      </div>
    </div>
  );
};

// ============== BAN DIALOG ==============
const BanDialog = ({
  open,
  onOpenChange,
  user,
  onConfirm,
  loading,
}: BanDialogProps) => {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
    }
  }, [open]);

  const handleConfirm = async () => {
    if (!user) return;
    await onConfirm(user.userId, reason);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-zinc-200 text-zinc-900 max-w-md dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <Ban className="h-5 w-5" />
            Khóa tài khoản
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-zinc-600 dark:text-zinc-400">
            Bạn có chắc chắn muốn khóa tài khoản của{" "}
            <span className="text-zinc-800 font-medium dark:text-zinc-200">{user?.fullName}</span>?
          </p>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-zinc-700 dark:text-zinc-300">
              Lý do khóa tài khoản <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Nhập lý do khóa tài khoản..."
              rows={4}
              className="bg-white border-zinc-300 text-zinc-800 resize-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Hủy
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={loading || !reason.trim()}
            className="bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Đang xử lý...
              </>
            ) : (
              "Xác nhận khóa"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ============== USER MANAGEMENT ==============
const UserManagement = () => {
  // State
  const [data, setData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Ban Dialog
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [banDialogLoading, setBanDialogLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: SearchUserRequest = {
        page,
        size: pageSize,
      };
      if (debouncedSearch) {
        params.searchText = debouncedSearch;
      }
      const response = await searchUsers(params);
      if (response.status.code === "200") {
        setData((response.data as unknown) as User[]);
        if (response.page) {
          setTotalPages(response.page.total_pages);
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

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Handle status toggle
  const handleStatusToggle = async (user: User) => {
    const newStatus = user.status === "ACTIVE" ? "BANNED" : "ACTIVE";

    if (newStatus === "BANNED") {
      setSelectedUser(user);
      setBanDialogOpen(true);
    } else {
      await updateUserStatusHandler(user.userId, newStatus, undefined);
    }
  };

  // Update user status
  const updateUserStatusHandler = async (
    userId: number,
    status: "ACTIVE" | "INACTIVE" | "BANNED",
    reason?: string
  ) => {
    try {
      const payload: UpdateUserStatusRequest = { status };
      if (reason) {
        payload.reason = reason;
      }
      const response = await updateUserStatus(userId, payload);
      if (response.status.code === "200") {
        toast.success(
          status === "BANNED"
            ? "Khóa tài khoản thành công"
            : "Mở khóa tài khoản thành công"
        );
        fetchUsers();
      } else {
        toast.error(response.status.message);
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật trạng thái:", error);
      toast.error("Không thể cập nhật trạng thái người dùng");
    }
  };

  // Handle ban confirm
  const handleBanConfirm = async (userId: number, reason: string) => {
    setBanDialogLoading(true);
    try {
      await updateUserStatusHandler(userId, "BANNED", reason);
      setBanDialogOpen(false);
    } finally {
      setBanDialogLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  // Get status badge
  const getStatusBadge = (status: User["status"]) => {
    switch (status) {
      case "ACTIVE":
        return (
          <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-600/20 dark:text-emerald-400 dark:border-emerald-600/30">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Hoạt động
          </Badge>
        );
      case "INACTIVE":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-600/20 dark:text-yellow-400 dark:border-yellow-600/30">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Không hoạt động
          </Badge>
        );
      case "BANNED":
        return (
          <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-600/20 dark:text-red-400 dark:border-red-600/30">
            <XCircle className="h-3 w-3 mr-1" />
            Đã khóa
          </Badge>
        );
      default:
        return null;
    }
  };

  // Get role badge
  const getRoleBadge = (roles: ("USER" | "ADMIN" | "ADMINISTRATOR")[] | null) => {
    if (!roles || roles.length === 0) return null;
    return (
      <div className="flex gap-1 flex-wrap">
        {roles.map((role, index) => (
          <Badge
            key={index}
            variant="outline"
            className="text-xs border-zinc-300 text-zinc-600 dark:border-zinc-600 dark:text-zinc-400"
          >
            {role === "ADMINISTRATOR" ? "Quản trị" : role === "ADMIN" ? "Admin" : "Người dùng"}
          </Badge>
        ))}
      </div>
    );
  };

  // Table Columns
  const columns = useMemo<ColumnDef<User, any>[]>(
    () => [
      {
        accessorKey: "userId",
        header: "Mã",
        cell: ({ row }) => (
          <span className="text-zinc-400">#{row.original.userId}</span>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center overflow-hidden border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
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
            <div className="flex flex-col">
              <span className="text-zinc-700 dark:text-zinc-300 font-medium">{row.original.email}</span>
              {row.original.fullName && (
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{row.original.fullName}</span>
              )}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "fullName",
        header: "Họ tên",
        cell: ({ row }) => (
          <span className="text-zinc-900 dark:text-zinc-200">{row.original.fullName || "-"}</span>
        ),
      },
      {
        accessorKey: "phone",
        header: "Số điện thoại",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <Phone className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            {row.original.phone || "-"}
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <Calendar className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            {formatDate(row.original.createdAt)}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {getStatusBadge(row.original.status)}
            {getRoleBadge(row.original.roleNames)}
          </div>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Thao tác",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Switch
              checked={row.original.status === "ACTIVE"}
              onCheckedChange={() => handleStatusToggle(row.original)}
              className={
                row.original.status === "ACTIVE"
                  ? "data-[state=checked]:bg-emerald-500"
                  : "data-[state=checked]:bg-red-500"
              }
            />
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className=" space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Quản lý người dùng</h1>
        <p className="text-zinc-500 mt-1 dark:text-zinc-400">
          Quản lý danh sách người dùng trong hệ thống
        </p>
      </div>

      {/* Filter */}
      <FilterUser searchText={searchText} onSearchChange={setSearchText} />

      {/* Table with Pagination */}
      <TableAdmin<User>
        columns={columns}
        data={data}
        loading={loading}
        pagination={{
          currentPage: page,
          totalPages: totalPages,
          totalRecords: totalRecords,
          pageSize: pageSize,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        emptyMessage="Không có người dùng nào"
      />

      {/* Ban Dialog */}
      <BanDialog
        open={banDialogOpen}
        onOpenChange={setBanDialogOpen}
        user={selectedUser}
        onConfirm={handleBanConfirm}
        loading={banDialogLoading}
      />
    </div>
  );
};

export default UserManagement;
