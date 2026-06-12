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
import brandAPI, { type Brand, type BrandFormData } from "@/api/branch/brandAPI";
import categoryAPI, { type Category } from "@/api/category/categoryAPI";

// ============== INTERFACES ==============
interface ActionItem {
  label: string;
  onClick: (row: Brand) => void;
  variant?: "default" | "destructive";
  icon?: React.ReactNode;
}

interface BrandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "add" | "view" | "edit";
  brand?: Brand | null;
  categories: Category[];
  onSubmit: (data: BrandFormData) => Promise<void>;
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

// ============== FILTER BRAND ==============
const FilterBrand = ({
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
            placeholder="Tìm kiếm thương hiệu..."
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
        Thêm thương hiệu
      </Button>
    </div>
  );
};

// ============== BRAND DIALOG ==============
const BrandDialog = ({
  open,
  onOpenChange,
  mode,
  brand,
  categories,
  onSubmit,
  loading,
}: BrandDialogProps) => {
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
  } = useForm<BrandFormData>({
    defaultValues: {
      name: "",
      categoryId: 0,
      isActive: true,
      logo: null,
    },
  });

  const selectedCategoryId = watch("categoryId");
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
      if (brand && (isView || isEdit)) {
        reset({
          name: brand.name,
          categoryId: brand.categoryId,
          isActive: brand.isActive,
          logo: null,
        });
      } else if (isAdd) {
        reset({
          name: "",
          categoryId: 0,
          isActive: true,
          logo: null,
        });
      }
    }
  }, [open, brand, isView, isEdit, isAdd, reset]);

  const onFormSubmit = async (data: BrandFormData) => {
    await onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-zinc-200 text-zinc-900 max-w-lg dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-zinc-900 dark:text-zinc-100">
            {isAdd && "Thêm thương hiệu mới"}
            {isEdit && "Chỉnh sửa thương hiệu"}
            {isView && "Chi tiết thương hiệu"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Logo Preview */}
          <div className="flex justify-center">
            <div className="relative w-24 h-24 rounded-lg border-2 border-dashed border-zinc-300 flex items-center justify-center bg-zinc-50 overflow-hidden dark:border-zinc-600 dark:bg-zinc-800/50">
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Logo Preview"
                  className="w-full h-full object-cover"
                />
              ) : brand?.logoUrl ? (
                <img
                  src={brand.logoUrl}
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="h-10 w-10 text-zinc-400 dark:text-zinc-600" />
              )}
            </div>
          </div>

          {/* Logo Upload */}
          {(isAdd || isEdit) && (
            <div className="space-y-2">
              <Label htmlFor="logo" className="text-zinc-700 dark:text-zinc-300">Logo thương hiệu</Label>
              <Input
                id="logo"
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
            <Label htmlFor="name" className="text-zinc-700 dark:text-zinc-300">
              Tên thương hiệu <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              {...register("name", { required: "Tên thương hiệu là bắt buộc" })}
              disabled={isView}
              placeholder="Nhập tên thương hiệu"
              className="bg-white border-zinc-300 text-zinc-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
            />
            {errors.name && (
              <p className="text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label className="text-zinc-700 dark:text-zinc-300">
              Danh mục <span className="text-red-500">*</span>
            </Label>
            <Select
              value={selectedCategoryId ? String(selectedCategoryId) : ""}
              onValueChange={(value) => setValue("categoryId", Number(value))}
              disabled={isView}
            >
              <SelectTrigger className="bg-white border-zinc-300 text-zinc-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200">
                <SelectValue placeholder="Chọn danh mục" />
              </SelectTrigger>
              <SelectContent className="bg-white border-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200">
                <SelectGroup>
                  {categories.map((cat) => (
                    <SelectItem
                      key={cat.categoryId}
                      value={String(cat.categoryId)}
                    >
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
                {isActive ? "Thương hiệu đang hoạt động" : "Thương hiệu bị vô hiệu hóa"}
              </p>
            </div>
            <Switch
              id="isActive"
              checked={isActive}
              onCheckedChange={(checked) => setValue("isActive", checked)}
              disabled={isView}
            />
          </div>

          {/* Description (for view mode) */}
          {isView && brand && (
            <div className="space-y-2">
              <Label className="text-zinc-700 dark:text-zinc-300">Mã thương hiệu</Label>
              <p className="text-zinc-900 dark:text-zinc-300">#{brand.brandId}</p>
            </div>
          )}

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
                )
              }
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

// ============== BRAND MANAGEMENT ==============
const BrandManagement = () => {
  // State
  const [data, setData] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Categories
  const [categories, setCategories] = useState<Category[]>([]);

  // Dialogs
  const [brandDialogOpen, setBrandDialogOpen] = useState(false);
  const [brandDialogMode, setBrandDialogMode] = useState<"add" | "view" | "edit">("add");
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [dialogLoading, setDialogLoading] = useState(false);

  // Confirm Dialog
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmDialogConfig, setConfirmDialogConfig] = useState({
    title: "",
    description: "",
    onConfirm: () => {},
  });

  // Fetch categories (for dropdown)
  const fetchCategories = useCallback(async () => {
    try {
      const response = await categoryAPI.getRootCategories();
      if (response.status.code === "200" && Array.isArray(response.data)) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
    }
  }, []);

  // Fetch brands
  const fetchBrands = useCallback(async () => {
    setLoading(true);
    try {
      const response = await brandAPI.getAll(page, pageSize);
      if (response.status.code === "200") {
        setData(response.data);
        if (response.page) {
          setTotalPages(response.page.total_pages);
          setTotalRecords(response.page.total_elements);
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải thương hiệu:", error);
      toast.error("Không thể tải danh sách thương hiệu");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Handlers
  const handleAddClick = () => {
    setSelectedBrand(null);
    setBrandDialogMode("add");
    setBrandDialogOpen(true);
  };

  const handleViewClick = (brand: Brand) => {
    setSelectedBrand(brand);
    setBrandDialogMode("view");
    setBrandDialogOpen(true);
  };

  const handleEditClick = (brand: Brand) => {
    setSelectedBrand(brand);
    setBrandDialogMode("edit");
    setBrandDialogOpen(true);
  };

  const handleDeleteClick = (brand: Brand) => {
    setSelectedBrand(brand);
    setConfirmDialogConfig({
      title: "Xóa thương hiệu",
      description: `Bạn có chắc chắn muốn xóa thương hiệu "${brand.name}"? Hành động này không thể hoàn tác.`,
      onConfirm: async () => {
        setDialogLoading(true);
        try {
          const response = await brandAPI.delete(brand.brandId);
          if (response.status.code === "200") {
            toast.success("Xóa thương hiệu thành công");
            setConfirmDialogOpen(false);
            fetchBrands();
          } else {
            toast.error(response.status.message);
          }
        } catch (error) {
          console.error("Lỗi khi xóa:", error);
          toast.error("Không thể xóa thương hiệu");
        } finally {
          setDialogLoading(false);
        }
      },
    });
    setConfirmDialogOpen(true);
  };

  const handleSubmitBrand = async (formData: BrandFormData) => {
    setDialogLoading(true);
    try {
      if (brandDialogMode === "add") {
        const response = await brandAPI.add(formData);
        if (response.status.code === "200") {
          toast.success("Thêm thương hiệu thành công");
          setBrandDialogOpen(false);
          fetchBrands();
        } else {
          toast.error(response.status.message);
        }
      } else if (brandDialogMode === "edit" && selectedBrand) {
        const response = await brandAPI.update(selectedBrand.brandId, formData);
        if (response.status.code === "200") {
          toast.success("Cập nhật thương hiệu thành công");
          setBrandDialogOpen(false);
          fetchBrands();
        } else {
          toast.error(response.status.message);
        }
      }
    } catch (error) {
      console.error("Lỗi khi lưu:", error);
      toast.error("Không thể lưu thương hiệu");
    } finally {
      setDialogLoading(false);
    }
  };

  // Table Columns
  const columns = useMemo<ColumnDef<Brand, any>[]>(
    () => [
      {
        accessorKey: "brandId",
        header: "Mã",
        cell: ({ row }) => (
          <span className="text-zinc-500 dark:text-zinc-400">#{row.original.brandId}</span>
        ),
      },
      {
        accessorKey: "name",
        header: "Thương hiệu",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center overflow-hidden border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
              {row.original.logoUrl ? (
                <img
                  src={row.original.logoUrl}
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
        accessorKey: "categoryName",
        header: "Danh mục",
        cell: ({ row }) => (
          <span className="text-zinc-700 dark:text-zinc-300">{row.original.categoryName}</span>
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
        onClick: (brand: Brand) => handleViewClick(brand),
      },
      {
        label: "Sửa",
        icon: <Pencil className="h-4 w-4" />,
        onClick: (brand: Brand) => handleEditClick(brand),
      },
      {
        label: "Xóa",
        icon: <Trash2 className="h-4 w-4" />,
        variant: "destructive" as const,
        onClick: (brand: Brand) => handleDeleteClick(brand),
      },
    ],
    []
  );

  return (
    <div className=" space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Quản lý thương hiệu</h1>
        <p className="text-zinc-500 mt-1 dark:text-zinc-400">
          Quản lý danh sách thương hiệu sản phẩm trong hệ thống
        </p>
      </div>

      {/* Filter */}
      <FilterBrand
        searchText={searchText}
        onSearchChange={setSearchText}
        onAddClick={handleAddClick}
      />

      {/* Table with Pagination */}
      <TableAdmin<Brand>
        columns={columns}
        data={data}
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
        emptyMessage="Không có thương hiệu nào"
      />

      {/* Brand Dialog */}
      <BrandDialog
        open={brandDialogOpen}
        onOpenChange={setBrandDialogOpen}
        mode={brandDialogMode}
        brand={selectedBrand}
        categories={categories}
        onSubmit={handleSubmitBrand}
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

export default BrandManagement;
