"use client";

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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Eye,
  Plus,
  Pencil,
  Trash2,
  Search,
  ImageIcon,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import TableAdmin from "../common/table-admin";
import categoryAPI, { type Category, type CategoryFormData, type CategoryTree } from "@/api/category/categoryAPI";

// ============== INTERFACES ==============
interface ActionItem {
  label: string;
  onClick: (row: Category) => void;
  variant?: "default" | "destructive";
  icon?: React.ReactNode;
}

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "add" | "view" | "edit";
  category?: Category | null;
  parentCategories: Category[];
  onSubmit: (data: CategoryFormData) => Promise<void>;
  loading?: boolean;
}

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  loading?: boolean;
}

// ============== FILTER CATEGORY ==============
const FilterCategory = ({
  searchText,
  onSearchChange,
  onAddClick,
}: {
  searchText: string;
  onSearchChange: (value: string) => void;
  onAddClick: () => void;
}) => {
  return (
    <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <div className="flex flex-1 gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
          <Input
            placeholder="Tìm kiếm danh mục..."
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>
      <Button
        onClick={onAddClick}
        className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
      >
        Thêm danh mục
      </Button>
    </div>
  );
};

// ============== CATEGORY DIALOG ==============
const CategoryDialog = ({
  open,
  onOpenChange,
  mode,
  category,
  parentCategories,
  onSubmit,
  loading,
}: CategoryDialogProps) => {
  const isView = mode === "view";
  const isEdit = mode === "edit";
  const isAdd = mode === "add";

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    defaultValues: {
      name: "",
      parentId: null,
      isActive: true,
      logo: null,
    },
  });

  const selectedParentId = watch("parentId");
  const isActive = watch("isActive");
  const logo = watch("logo");

  // Create preview URL when logo file is selected
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (logo && logo instanceof File) {
      const url = URL.createObjectURL(logo);
      setLogoPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setLogoPreview(null);
    }
  }, [logo]);

  useEffect(() => {
    if (open) {
      if (category && (isView || isEdit)) {
        reset({
          name: category.name,
          parentId: category.parentId,
          isActive: category.isActive,
          logo: null,
        });
      } else if (isAdd) {
        reset({
          name: "",
          parentId: null,
          isActive: true,
          logo: null,
        });
      }
    }
  }, [open, category, isView, isEdit, isAdd, reset]);

  const onFormSubmit = async (data: CategoryFormData) => {
    await onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-zinc-200 text-zinc-900 max-w-lg dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-zinc-900 dark:text-zinc-100">
            {isAdd && "Thêm danh mục mới"}
            {isEdit && "Chỉnh sửa danh mục"}
            {isView && "Chi tiết danh mục"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Icon Preview */}
          <div className="flex justify-center">
            <div className="relative w-24 h-24 rounded-lg border-2 border-dashed border-zinc-300 flex items-center justify-center bg-zinc-50 overflow-hidden dark:border-zinc-600 dark:bg-zinc-800/50">
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Icon Preview"
                  className="w-full h-full object-cover"
                />
              ) : category?.iconUrl ? (
                <img
                  src={category.iconUrl}
                  alt="Icon"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="h-10 w-10 text-zinc-400 dark:text-zinc-600" />
              )}
            </div>
          </div>

          {/* Icon Upload */}
          {(isAdd || isEdit) && (
            <div className="space-y-2">
              <Label htmlFor="icon" className="text-zinc-700 dark:text-zinc-300">Icon danh mục</Label>
              <Input
                id="icon"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setValue("logo", file);
                  }
                }}
                className="bg-white border-zinc-300 text-zinc-800 cursor-pointer file:cursor-pointer file:bg-black file:border-0 file:text-white file:px-3 file:py-1 file:rounded file:mr-2 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
              />
            </div>
          )}

          {/* Name */}
          <div className="space-y-2">
               {/* Category ID (for view mode) */}
          {isView && category && (
            <div className="space-y-2">
              <Label className="text-zinc-700 dark:text-zinc-300">Mã danh mục</Label>
              <p className="text-zinc-900 dark:text-zinc-300">#{category.categoryId}</p>
            </div>
          )}
            <Label htmlFor="name" className="text-zinc-700 dark:text-zinc-300 mt-3">
              Tên danh mục <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              {...register("name", { required: "Tên danh mục là bắt buộc" })}
              disabled={isView}
              placeholder="Nhập tên danh mục"
              className="bg-white border-zinc-300 text-zinc-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Parent Category */}
          <div className="space-y-2">
            <Label className="text-zinc-700 dark:text-zinc-300">Danh mục cha</Label>
            <Select
              value={selectedParentId ? String(selectedParentId) : ""}
              onValueChange={(value) =>
                setValue("parentId", value === "none" ? null : Number(value))
              }
              disabled={isView}
            >
              <SelectTrigger className="bg-white border-zinc-300 text-zinc-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200">
                <SelectValue placeholder="Chọn danh mục cha (không bắt buộc)" />
              </SelectTrigger>
              <SelectContent className="bg-white border-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200">
                <SelectGroup>
                  <SelectItem value="none"></SelectItem>
                  {parentCategories.map((cat) => (
                    <SelectItem key={cat.categoryId} value={String(cat.categoryId)}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Active Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
            <div className="space-y-0.5">
              <Label htmlFor="isActive" className="text-base text-zinc-800 dark:text-zinc-200">
                Trạng thái hoạt động
              </Label>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {isActive ? "Danh mục đang hoạt động" : "Danh mục bị vô hiệu hóa"}
              </p>
            </div>
            <Switch
              id="isActive"
              checked={isActive}
              onCheckedChange={(checked) => setValue("isActive", checked)}
              disabled={isView}
            />
          </div>

       

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {isView ? "Đóng" : "Hủy"}
            </Button>
            {(isAdd || isEdit) && (
              <Button
                type="submit"
                disabled={loading}
                className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : isAdd ? (
                  "Thêm mới"
                ) : (
                  "Lưu thay đổi"
                )}
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// ============== CONFIRM DIALOG ==============
const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  loading,
}: ConfirmDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-zinc-200 text-zinc-900 max-w-md dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-zinc-900 dark:text-zinc-100">{title}</DialogTitle>
        </DialogHeader>
        <p className="text-zinc-600 dark:text-zinc-400">{description}</p>
        <DialogFooter className="gap-2 sm:gap-0">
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
                Đang xóa...
              </>
            ) : (
              "Xác nhận xóa"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


const CategoryManagement = () => {
  // State
  const [data, setData] = useState<(CategoryTree & { level: number })[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Parent Categories (for dropdown)
  const [parentCategories, setParentCategories] = useState<Category[]>([]);

  // Dialogs
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [categoryDialogMode, setCategoryDialogMode] = useState<"add" | "view" | "edit">("add");
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [dialogLoading, setDialogLoading] = useState(false);

  // Confirm Dialog
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmDialogConfig, setConfirmDialogConfig] = useState({
    title: "",
    description: "",
    onConfirm: () => {},
  });

  // Fetch parent categories (for dropdown)
  const fetchParentCategories = useCallback(async () => {
    try {
      const response = await categoryAPI.getRootCategories();
      if (response.status.code === "200" && Array.isArray(response.data)) {
        setParentCategories(response.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh mục cha:", error);
    }
  }, []);

  // Helper to flatten tree data with level info
  const flattenTree = (categories: CategoryTree[], level = 0): (CategoryTree & { level: number })[] => {
    const result: (CategoryTree & { level: number })[] = [];
    for (const category of categories) {
      result.push({ ...category, level });
      if (category.childrens && category.childrens.length > 0) {
        result.push(...flattenTree(category.childrens as CategoryTree[], level + 1));
      }
    }
    return result;
  };

  // Fetch categories - get all data then paginate client-side
  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await categoryAPI.getAllTree(searchText || undefined, undefined, undefined);
      if (response.status.code === "200") {
        const flatData = flattenTree(response.data);
        setData(flatData);
        setTotalPages(Math.ceil(flatData.length / pageSize));
        setTotalRecords(flatData.length);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
      toast.error("Không thể tải danh sách danh mục");
    } finally {
      setLoading(false);
    }
  }, [searchText, pageSize]);

  // Paginated data based on current page
  const paginatedData = useMemo(() => {
    const startIndex = (page - 1) * pageSize;
    return data.slice(startIndex, startIndex + pageSize);
  }, [data, page, pageSize]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchParentCategories();
  }, [fetchParentCategories]);

  // Handlers
  const handleAddClick = () => {
    setSelectedCategory(null);
    setCategoryDialogMode("add");
    setCategoryDialogOpen(true);
  };

  const handleViewClick = (category: Category) => {
    setSelectedCategory(category);
    setCategoryDialogMode("view");
    setCategoryDialogOpen(true);
  };

  const handleEditClick = (category: Category) => {
    setSelectedCategory(category);
    setCategoryDialogMode("edit");
    setCategoryDialogOpen(true);
  };

  const handleDeleteClick = (category: Category) => {
    setSelectedCategory(category);
    setConfirmDialogConfig({
      title: "Xóa danh mục",
      description: `Bạn có chắc chắn muốn xóa danh mục "${category.name}"? Hành động này không thể hoàn tác.`,
      onConfirm: async () => {
        setDialogLoading(true);
        try {
          const response = await categoryAPI.delete(category.categoryId);
          if (response.status.code === "200") {
            toast.success("Xóa danh mục thành công");
            setConfirmDialogOpen(false);
            fetchCategories();
          } else {
            toast.error(response.status.message);
          }
        } catch (error) {
          console.error("Lỗi khi xóa:", error);
          toast.error("Không thể xóa danh mục");
        } finally {
          setDialogLoading(false);
        }
      },
    });
    setConfirmDialogOpen(true);
  };

  const handleSubmitCategory = async (formData: CategoryFormData) => {
    setDialogLoading(true);
    try {
      if (categoryDialogMode === "add") {
        const response = await categoryAPI.add(formData);
        if (response.status.code === "200") {
          toast.success("Thêm danh mục thành công");
          setCategoryDialogOpen(false);
          fetchCategories();
        } else {
          toast.error(response.status.message);
        }
      } else if (categoryDialogMode === "edit" && selectedCategory) {
        const response = await categoryAPI.update(selectedCategory.categoryId, formData);
        if (response.status.code === "200") {
          toast.success("Cập nhật danh mục thành công");
          setCategoryDialogOpen(false);
          fetchCategories();
        } else {
          toast.error(response.status.message);
        }
      }
    } catch (error) {
      console.error("Lỗi khi lưu:", error);
      toast.error("Không thể lưu danh mục");
    } finally {
      setDialogLoading(false);
    }
  };

  // Table Columns
  const columns = useMemo<ColumnDef<CategoryTree & { level: number }, any>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Tên danh mục",
        cell: ({ row }) => (
          <div className="flex items-center gap-3" style={{ paddingLeft: `${row.original.level * 24}px` }}>
            {row.original.level > 0 && (
              <span className="text-zinc-400 dark:text-zinc-600">└─</span>
            )}
            <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center overflow-hidden border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
              {row.original.iconUrl ? (
                <img
                  src={row.original.iconUrl}
                  alt={row.original.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-lg font-bold text-zinc-500 dark:text-zinc-400">
                  {row.original.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <span className="font-medium text-zinc-900 dark:text-zinc-200">{row.original.name}</span>
          </div>
        ),
      },
      {
        accessorKey: "parentName",
        header: "Danh mục cha",
        cell: ({ row }) => (
          <span className="text-zinc-700 dark:text-zinc-300">
            {row.original.parentName || <span className="text-zinc-400 italic dark:text-zinc-500">-</span>}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge
            variant={row.original.isActive ? "default" : "destructive"}
            className={
              row.original.isActive
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "bg-red-100 text-red-700 border-red-200 dark:bg-red-600/20 dark:text-red-400 dark:border-red-600/30"
            }
          >
            {row.original.isActive ? (
              <CheckCircle2 className="h-3 w-3 mr-1" />
            ) : (
              <XCircle className="h-3 w-3 mr-1" />
            )}
            {row.original.isActive ? "Hoạt động" : "Không hoạt động"}
          </Badge>
        ),
      },
    ],
    []
  );

  // Table Actions for dropdown
  const actions = useMemo<ActionItem[]>(
    () => [
      {
        label: "Xem",
        icon: <Eye className="h-4 w-4" />,
        onClick: handleViewClick,
      },
      {
        label: "Sửa",
        icon: <Pencil className="h-4 w-4" />,
        onClick: handleEditClick,
      },
      {
        label: "Xóa",
        icon: <Trash2 className="h-4 w-4" />,
        variant: "destructive" as const,
        onClick: handleDeleteClick,
      },
    ],
    []
  );

  return (
    <div className=" space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Quản lý danh mục</h1>
        <p className="text-zinc-500 mt-1 dark:text-zinc-400">
          Quản lý danh sách danh mục sản phẩm trong hệ thống
        </p>
      </div>

      {/* Filter */}
      <FilterCategory
        searchText={searchText}
        onSearchChange={setSearchText}
        onAddClick={handleAddClick}
      />

      {/* Table with Pagination */}
      <TableAdmin<CategoryTree & { level: number }>
        columns={columns}
        data={paginatedData}
        loading={loading}
        actions={actions}
        pagination={{
          currentPage: page,
          totalPages: totalPages,
          totalRecords: totalRecords,
          pageSize: pageSize,
          onPageChange: setPage,
          onPageSizeChange: setPageSize,
        }}
        emptyMessage="Không có danh mục nào"
      />

      {/* Category Dialog */}
      <CategoryDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        mode={categoryDialogMode}
        category={selectedCategory}
        parentCategories={parentCategories}
        onSubmit={handleSubmitCategory}
        loading={dialogLoading}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialogOpen}
        onOpenChange={setConfirmDialogOpen}
        title={confirmDialogConfig.title}
        description={confirmDialogConfig.description}
        onConfirm={confirmDialogConfig.onConfirm}
        loading={dialogLoading}
      />
    </div>
  );
};

export default CategoryManagement;
