"use client";

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Send,
  MapPin,
  X,
  Plus,
  Image as ImageIcon,
  Video,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  Loader2,
  AlertTriangle,
  MapPinPlus,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import categoryAPI from "@/api/category/categoryAPI";
import brandAPI from "@/api/branch/brandAPI";
import { getUserAddressesApi, addAddressApi } from "@/api/address/addressAPI";
import { useAppSelector } from "@/store/index";
import postAPI, { type Post as ApiPost } from "@/api/post/postAPI";
import { useMediaUpload } from "@/hooks/useMediaUpload";

// ─── Types ───────────────────────────────────────────────────────────────────

type ConditionGrade = "NEW" | "LIKE_NEW" | "GOOD" | "FAIR" | "POOR";

const CONDITIONS: { value: ConditionGrade; label: string; sub: string }[] = [
  { value: "NEW", label: "Mới", sub: "New" },
  { value: "LIKE_NEW", label: "Như mới", sub: "Like new" },
  { value: "GOOD", label: "Tốt", sub: "Good" },
  { value: "FAIR", label: "Khá", sub: "Fair" },
  { value: "POOR", label: "Kém", sub: "Poor" },
];

const TAG_SUGGESTIONS = [
  "fullbox",
  "nguyên hộp",
  "bảo hành còn",
  "tphcm",
  "256gb",
];

interface HomeCreatePostProps {
  editPost?: ApiPost;
  onEditSuccess?: () => void;
}

// ─── Dialog tạo địa chỉ mới ───────────────────────────────────────────────────
interface AddAddressDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (addressId: string) => void;
}

const AddAddressDialog = ({ open, onOpenChange, onSuccess }: AddAddressDialogProps) => {
  const [provinces, setProvinces] = useState<any[]>([]);
  const [province, setProvince] = useState("");
  const [wards, setWards] = useState<any[]>([]);
  const [ward, setWard] = useState("");
  const [addressDetail, setAddressDetail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load provinces on mount
  useEffect(() => {
    const loadProvinces = async () => {
      try {
        const { getProvincesApi } = await import("@/api/address/addressAPI");
        const data = await getProvincesApi();
        setProvinces(data);
      } catch (err) {
        console.error("Lỗi load tỉnh/thành:", err);
      }
    };
    loadProvinces();
  }, []);

  // Load wards when province changes
  useEffect(() => {
    const loadWards = async () => {
      if (!province) {
        setWards([]);
        setWard("");
        return;
      }
      try {
        setLoading(true);
        const { getWardsApi } = await import("@/api/address/addressAPI");
        const data = await getWardsApi(province);
        setWards(data);
      } catch (err) {
        console.error("Lỗi load phường/xã:", err);
      } finally {
        setLoading(false);
      }
    };
    loadWards();
  }, [province]);

  const handleSubmit = async () => {
    if (!province) return toast.error("Vui lòng chọn tỉnh/thành phố");
    if (!ward) return toast.error("Vui lòng chọn phường/xã");
    if (!addressDetail.trim()) return toast.error("Vui lòng nhập địa chỉ chi tiết");

    try {
      setSubmitting(true);
      const selectedProvince = provinces.find((p) => p.province_code === province);
      const selectedWard = wards.find((w) => w.ward_code === ward);

      const res = await addAddressApi({
        province: selectedProvince?.name || province,
        ward: selectedWard?.ward_name || ward,
        addressDetail: addressDetail.trim(),
      });

      if (res.status.code === "200" || res.status.code === "201") {
        const newAddress = res.data[0];
        toast.success("Tạo địa chỉ thành công!");
        onSuccess(String(newAddress.addressId));
        // Reset form
        setProvince("");
        setWard("");
        setAddressDetail("");
      }
    } catch (err: any) {
      console.error("Lỗi tạo địa chỉ:", err);
      toast.error(err?.response?.data?.message || "Tạo địa chỉ thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            <MapPinPlus className="size-5 text-emerald-500" />
            Tạo địa chỉ mới
          </DialogTitle>
          <DialogDescription className="text-zinc-600 dark:text-zinc-400">
            Thêm địa chỉ giao hàng mới cho bài đăng của bạn
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Tỉnh/Thành phố */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Tỉnh/Thành phố <span className="text-rose-500">*</span>
            </Label>
            <Select value={province} onValueChange={setProvince}>
              <SelectTrigger className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                <SelectValue placeholder="Chọn tỉnh/thành phố" />
              </SelectTrigger>
              <SelectContent>
                {provinces.map((p) => (
                  <SelectItem key={p.province_code} value={p.province_code}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Phường/Xã */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Phường/Xã <span className="text-rose-500">*</span>
            </Label>
            <Select value={ward} onValueChange={setWard} disabled={!province || loading}>
              <SelectTrigger className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                <SelectValue placeholder={loading ? "Đang tải..." : "Chọn phường/xã"} />
              </SelectTrigger>
              <SelectContent>
                {wards.map((w) => (
                  <SelectItem key={w.ward_code} value={w.ward_code}>
                    {w.ward_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Địa chỉ chi tiết */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Địa chỉ chi tiết <span className="text-rose-500">*</span>
            </Label>
            <Input
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              placeholder="Ví dụ: 123 Nguyễn Trãi, phòng 401"
              className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || !province || !ward || !addressDetail.trim()}
            className="bg-emerald-500 hover:bg-emerald-600 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Đang tạo...
              </>
            ) : (
              "Tạo địa chỉ"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export function HomeCreatePost({ editPost, onEditSuccess }: HomeCreatePostProps) {
  const isEditMode = !!editPost;

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [category, setCategory] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [condition, setCondition] = useState<ConditionGrade>("NEW");
  const [address, setAddress] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([
    { key: "", value: "" },
  ]);

  // UI state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [slideOpen, setSlideOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [moderationConfirmOpen, setModerationConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [addAddressOpen, setAddAddressOpen] = useState(false);

  // Remote data
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);

  const { user } = useAppSelector((state: any) => state.auth);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    mediaItems,
    uploading,
    addFiles,
    uploadAll,
    removeItem,
    reset: resetMedia,
    setInitialItems,
  } = useMediaUpload();

  // Pre-fill form data when editing
  useEffect(() => {
    if (editPost) {
      setTitle(editPost.title || "");
      setDescription(editPost.description || "");
      setPrice(editPost.price?.toString() || "");
      setOriginalPrice(editPost.originalPrice?.toString() || "");
      setCategory(editPost.category?.categoryId?.toString() || "");
      setSelectedBrand(editPost.brand?.brandId?.toString() || "");
      setCondition((editPost.conditionGrade as ConditionGrade) || "NEW");
      setAddress(editPost.address?.addressId?.toString() || "");
      setTags(editPost.tags || []);

      // Pre-fill specs/attributes
      if (editPost.attributes && editPost.attributes.length > 0) {
        setSpecs(
          editPost.attributes.map((attr) => ({
            key: attr.attributeKey || "",
            value: attr.attributeValue || "",
          }))
        );
      }

      // Pre-fill media from existing images
      if (editPost.images && editPost.images.length > 0) {
        const existingItems = editPost.images.map((img, idx) => {
          // Normalize mimeType từ API (IMAGE -> image/jpeg, VIDEO -> video/mp4)
          let mimeType = img.mediaType || "image/jpeg";
          if (mimeType === "IMAGE") mimeType = "image/jpeg";
          else if (mimeType === "VIDEO") mimeType = "video/mp4";

          return {
            file: undefined as unknown as File,
            objectKey: img.publicUrl || "",
            thumbnailKey: img.thumbnailUrl || undefined,
            fileName: `image-${idx}.jpg`,
            mimeType,
            fileSize: 0,
            width: img.width,
            height: img.height,
            duration: img.duration,
            sortOrder: img.sortOrder || idx + 1,
            localUrl: img.thumbnailUrl || img.publicUrl || "",
            thumbnailUrl: img.thumbnailUrl || img.publicUrl || "",
          };
        });
        setInitialItems(existingItems);
      }
    }
  }, [editPost]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryRes, brandRes] = await Promise.all([
          categoryAPI.getAllTree(),
          brandAPI.getAllData(),
        ]);
        if (categoryRes.data) setCategories(categoryRes.data);
        // Ensure brands is always an array
        if (Array.isArray(brandRes)) {
          setBrands(brandRes);
        } else if (brandRes && typeof brandRes === 'object') {
          // Handle nested data format
          const brandData = (brandRes as any).data?.[0] || (brandRes as any).data || [];
          setBrands(Array.isArray(brandData) ? brandData : []);
        } else {
          setBrands([]);
        }

        if (user?.userId) {
          const addressRes = await getUserAddressesApi(user.userId);
          if (addressRes.data) setAddresses(addressRes.data);
        }
      } catch (err) {
        console.error("Lỗi khi gọi API:", err);
      }
    };
    fetchData();
  }, [user?.userId]);

  const fmtPrice = (val: string) => {
    const n = parseInt(val) || 0;
    return n > 0 ? n.toLocaleString("vi-VN") + " ₫" : "—";
  };

  const condLabel = CONDITIONS.find((c) => c.value === condition)?.label ?? "";

  const handleTagKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = tagInput.trim().replace(/,/g, "");
      if (val && !tags.includes(val)) setTags((prev) => [...prev, val]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) =>
    setTags((prev) => prev.filter((t) => t !== tag));

  const addSpec = () => setSpecs((prev) => [...prev, { key: "", value: "" }]);

  const updateSpec = (index: number, field: "key" | "value", val: string) => {
    setSpecs((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: val } : s)),
    );
  };

  const removeSpec = (index: number) =>
    setSpecs((prev) => prev.filter((_, i) => i !== index));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      await addFiles(e.target.files);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openSlide = (index: number) => {
    setCurrentSlide(index);
    setSlideOpen(true);
  };

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % mediaItems.length);
  const prevSlide = () =>
    setCurrentSlide(
      (prev) => (prev - 1 + mediaItems.length) % mediaItems.length,
    );

  const handleSubmit = async () => {
    if (!title.trim()) return toast.error("Vui lòng nhập tiêu đề");
    if (!category) return toast.error("Vui lòng chọn danh mục");
    if (!price || Number(price) <= 0)
      return toast.error("Vui lòng nhập giá bán");

    if (isEditMode) {
      // In edit mode, show moderation confirmation
      setModerationConfirmOpen(true);
    } else {
      // In create mode, show normal confirmation
      setConfirmOpen(true);
    }
  };

  const handleConfirmSubmit = async () => {
    setConfirmOpen(false);
    setModerationConfirmOpen(false);
    setSubmitting(true);

    try {
      const uploadedMedia = await uploadAll();

      if (isEditMode && editPost) {
        // Edit mode - call update API
        await postAPI.updatePost(editPost.postId, {
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          originalPrice: Number(originalPrice) || 0,
          categoryId: Number(category),
          brandId: Number(selectedBrand) || 0,
          conditionGrade: condition,
          addressId: Number(address) || 0,
          tagNames: tags,
          attributes: specs
            .filter((s) => s.key && s.value)
            .map((s, idx) => ({
              attributeKey: s.key,
              attributeValue: s.value,
              sortOrder: idx + 1,
            })),
          mediaList: uploadedMedia.map((m, idx) => ({
            objectKey: m.objectKey,
            thumbnailKey: m.thumbnailKey || null,
            fileName: m.fileName,
            mimeType: m.mimeType,
            fileSize: m.fileSize,
            width: m.width,
            height: m.height,
            duration: m.duration,
            sortOrder: idx + 1,
          })),
        } as any);

        onEditSuccess?.();
        navigate("/my-posts");
      } else {
        // Create mode
        await postAPI.createPost({
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          originalPrice: Number(originalPrice) || 0,
          categoryId: Number(category),
          brandId: Number(selectedBrand) || 0,
          conditionGrade: condition,
          addressId: Number(address) || 0,
          tagNames: tags,
          attributes: specs
            .filter((s) => s.key && s.value)
            .map((s, idx) => ({
              attributeKey: s.key,
              attributeValue: s.value,
              sortOrder: idx + 1,
            })),
          mediaList: uploadedMedia.map((m, idx) => ({
            objectKey: m.objectKey,
            thumbnailKey: m.thumbnailKey || null,
            fileName: m.fileName,
            mimeType: m.mimeType,
            fileSize: m.fileSize,
            width: m.width,
            height: m.height,
            duration: m.duration,
            sortOrder: idx + 1,
          })),
        });

        toast.success(
          "Đăng bài thành công! Vui lòng chờ bộ phận kiểm duyệt duyệt bài",
        );
        navigate("/my-home-page");
      }

      setTitle("");
      setDescription("");
      setPrice("");
      setOriginalPrice("");
      setCategory("");
      setSelectedBrand("");
      setCondition("NEW");
      setAddress("");
      setTags([]);
      setSpecs([{ key: "", value: "" }]);
      resetMedia();
    } catch (err: any) {
      console.error("Lỗi submit:", JSON.stringify(err?.response?.data, null, 2));
      console.error("Full error:", err);
      const errorData = err?.response?.data;
      let errorMsg = "Cập nhật thất bại";
      if (errorData?.errors) {
        // Validation errors
        const errors = errorData.errors;
        errorMsg = Object.values(errors)[0] as string || errorMsg;
      } else if (errorData?.message) {
        errorMsg = errorData.message;
      }
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full max-w-[820px] space-y-4">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-700/50 dark:bg-zinc-900">
        {/* Header */}
        <div className="mb-4 flex items-center gap-2 text-rose-500 dark:text-rose-300">
          <p className="text-xs font-semibold uppercase tracking-widest">
            {isEditMode ? "Sửa bài viết" : "Tạo bài viết"}
          </p>
        </div>

        {/* Tiêu đề */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Tiêu đề <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: iPhone 14 Pro Max 256GB Deep Purple..."
            className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600"
          />
        </div>

        {/* Danh mục + Thương hiệu */}
        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Danh mục <span className="text-rose-500 dark:text-rose-400">*</span>
            </label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
                <SelectValue placeholder="Chọn danh mục" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((parent) => (
                  <SelectGroup key={parent.categoryId}>
                    <SelectItem
                      value={String(parent.categoryId)}
                      className="font-semibold text-sm"
                    >
                      {parent.name}
                    </SelectItem>
                    {parent.childrens?.map((child: any) => (
                      <SelectItem
                        key={child.categoryId}
                        value={String(child.categoryId)}
                        className="pl-6 text-xs text-zinc-400"
                      >
                        {child.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Thương hiệu
            </label>
            <Select value={selectedBrand} onValueChange={setSelectedBrand}>
              <SelectTrigger className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
                <SelectValue placeholder="Chọn thương hiệu" />
              </SelectTrigger>
              <SelectContent>
                {brands.map((brand) => (
                  <SelectItem key={brand.brandId} value={String(brand.brandId)}>
                    {brand.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Giá */}
        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Giá bán <span className="text-rose-500 dark:text-rose-400">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                ₫
              </span>
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="border-zinc-300 bg-white pl-7 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                placeholder="0"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Giá gốc
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                ₫
              </span>
              <Input
                type="number"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="border-zinc-300 bg-white pl-7 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Tình trạng */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Tình trạng <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <div className="grid grid-cols-5 gap-2">
            {CONDITIONS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setCondition(c.value)}
                className={cn(
                  "rounded-lg border px-2 py-2 text-center transition-all",
                  condition === c.value
                    ? "border-emerald-500/60 bg-emerald-500/10"
                    : "border-zinc-300 bg-white hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:border-zinc-500",
                )}
              >
                <span
                  className={cn(
                    "block text-xs font-medium",
                    condition === c.value
                      ? "text-emerald-600 dark:text-emerald-300"
                      : "text-zinc-700 dark:text-zinc-300",
                  )}
                >
                  {c.label}
                </span>
                <span className="block text-[10px] text-zinc-500">{c.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mô tả */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Mô tả
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả chi tiết tình trạng, phụ kiện đi kèm, lý do bán..."
            className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600"
            rows={3}
          />
        </div>

        {/* Địa chỉ */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Địa chỉ
          </label>
          <div className="flex gap-2">
            <Select value={address} onValueChange={setAddress}>
              <SelectTrigger className="flex-1 border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
                <SelectValue placeholder="Chọn địa chỉ" />
              </SelectTrigger>
              <SelectContent>
                {addresses.map((addr: any) => (
                  <SelectItem key={addr.addressId} value={String(addr.addressId)}>
                    {addr.addressLine}, {addr.ward}, {addr.province}
                  </SelectItem>
                ))}
                {addresses.length === 0 && (
                  <SelectItem value="__no_address__" disabled>
                    Chưa có địa chỉ nào
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddAddressOpen(true)}
              className="gap-1.5 border-zinc-400 text-zinc-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300 whitespace-nowrap"
            >
              <Plus className="size-3.5" />
              Tạo địa chỉ
            </Button>
          </div>
        </div>

        {/* Tags */}
        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Tags
          </label>
          <div
            className="flex min-h-[40px] cursor-text flex-wrap gap-1.5 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
            onClick={() => document.getElementById("tagInput")?.focus()}
          >
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="gap-1 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-0.5 opacity-70 hover:opacity-100"
                >
                  <X className="size-2.5" />
                </button>
              </Badge>
            ))}
            <input
              id="tagInput"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKey}
              placeholder={tags.length === 0 ? "Nhập tag rồi Enter..." : ""}
              className="min-w-[80px] bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-500 dark:text-zinc-100 dark:placeholder:text-zinc-600"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TAG_SUGGESTIONS.filter((s) => !tags.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setTags((prev) => [...prev, s])}
                className="flex items-center gap-1 rounded-full border border-zinc-300 px-2.5 py-0.5 text-xs text-zinc-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
              >
                <Plus className="size-2.5" /> {s}
              </button>
            ))}
          </div>
        </div>

        {/* Thông tin bổ sung */}
        <div className="mb-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
            <span className="size-1.5 rounded-full bg-indigo-500" />
            Thông tin bổ sung
          </h3>
          <div className="space-y-2">
            {specs.map((spec, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={spec.key}
                  onChange={(e) => updateSpec(index, "key", e.target.value)}
                  placeholder="Thuộc tính (VD: Trọng lượng)"
                  className="flex-1 border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-600"
                />
                <Input
                  value={spec.value}
                  onChange={(e) => updateSpec(index, "value", e.target.value)}
                  placeholder="Giá trị (VD: 200g)"
                  className="flex-1 border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-600"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSpec(index)}
                  className="text-zinc-500 hover:text-rose-400"
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSpec}
              className="mt-2 gap-1.5 border-zinc-400 text-zinc-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
            >
              <Plus className="size-3.5" />
              Thêm thuộc tính
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
          {/* Đính kèm */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5 border-zinc-400 text-zinc-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
            >
              <Paperclip className="size-3.5" />
              Đính kèm
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Thumbnail bar */}
            {mediaItems.length > 0 && (
              <div className="flex items-center gap-1">
                {mediaItems.slice(0, 3).map((item, idx) => (
                  <div
                    key={idx}
                    className="group relative size-10 overflow-hidden rounded-lg border border-zinc-700"
                  >
                    <div
                      onClick={() => openSlide(idx)}
                      className="size-full cursor-pointer"
                    >
                      {item.thumbnailUrl ? (
                        <div className="relative size-full">
                          <img
                            src={item.thumbnailUrl}
                            alt=""
                            className="size-full object-cover"
                          />
                          {item.mimeType.startsWith("video/") && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <div className="flex size-5 items-center justify-center rounded-full bg-white/80">
                                <Video className="size-2.5 text-zinc-900" />
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex size-full items-center justify-center bg-zinc-800">
                          <Video className="size-4 text-zinc-300" />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeItem(idx);
                      }}
                      className="absolute right-0 top-0 hidden size-4 items-center justify-center rounded-bl-md bg-black/70 group-hover:flex"
                    >
                      <X className="size-2.5 text-white" />
                    </button>
                  </div>
                ))}
                {mediaItems.length > 3 && (
                  <div className="flex size-10 items-center justify-center rounded-lg border border-zinc-700 text-xs text-zinc-400">
                    +{mediaItems.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Xem trước */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-zinc-400 text-zinc-700 hover:border-indigo-500 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-indigo-500 dark:hover:text-indigo-300"
                >
                  {previewOpen ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                  Xem trước
                </Button>
              </DialogTrigger>
              <DialogContent className="!w-[756px] !max-w-[calc(100%-2rem)] border-zinc-200 bg-white p-0 dark:border-zinc-800 dark:bg-zinc-950">
                <DialogHeader className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
                  <DialogTitle className="flex items-center gap-2 text-sm text-zinc-900 dark:text-zinc-200">
                    <Eye className="size-4 text-indigo-500 dark:text-indigo-400" />
                    Xem trước bài đăng
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Xem trước nội dung bài đăng trước khi đăng
                  </DialogDescription>
                </DialogHeader>

                <div className="max-h-[80vh] overflow-y-auto p-4">
                  <div className="mb-4 flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-50 px-3 py-2 text-xs text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                    <Eye className="size-3.5 shrink-0" />
                    Đây là bản xem trước — bài chưa được đăng
                  </div>

                  <article className="w-full rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
                    <header className="mb-3 flex items-center gap-3">
                      <Avatar className="size-8 border border-zinc-300 dark:border-zinc-700/80">
                        <AvatarFallback className="bg-indigo-100 text-xs text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">
                          {user?.fullName
                            ?.split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase() || "NT"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {user?.fullName || "Người dùng"}
                        </p>
                        <p className="flex items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                          <MapPin className="size-3" />
                          {(() => {
                            const selectedAddr = addresses.find(
                              (a: any) => String(a.addressId) === address,
                            );
                            return selectedAddr
                              ? `${selectedAddr.addressLine}, ${selectedAddr.ward}, ${selectedAddr.province}`
                              : "Chưa chọn địa chỉ";
                          })()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {condLabel && (
                          <span className="rounded-full border border-indigo-500/30 bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                            {condLabel}
                          </span>
                        )}
                        <Badge
                          variant="outline"
                          className="rounded-full border-emerald-500/40 text-xs text-emerald-600 dark:text-emerald-300"
                        >
                          Đang bán
                        </Badge>
                      </div>
                    </header>

                    <h2 className="mb-3 text-[22px] font-semibold leading-[1.35] text-zinc-900 dark:text-zinc-50">
                      {title || "Tiêu đề bài đăng"}
                    </h2>








                    {/* Media preview grid — bỏ h-[360px] cố định, dùng aspect-ratio */}
                    {mediaItems.length > 0 ? (
                      <div className="mb-4 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
                        {mediaItems.length === 1 ? (
                          // 1 ảnh: để ảnh tự quyết định chiều cao, không crop
                          <div className="relative w-full">
                            <img
                              src={mediaItems[0].thumbnailUrl}
                              alt=""
                              className="w-full object-contain" // ← bỏ h-[360px], dùng object-contain
                            />
                            {mediaItems[0].mimeType.startsWith("video/") && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="flex size-12 items-center justify-center rounded-full bg-black/50">
                                  <Video className="size-6 text-white" />
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          // Nhiều ảnh: dùng aspect-[16/9] thay vì h-[360px]
                          <div className="grid aspect-[16/9] grid-cols-[1.9fr_1fr] gap-2 p-2">
                            <div className="relative overflow-hidden rounded-lg">
                              <img
                                src={mediaItems[0].thumbnailUrl}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                              {mediaItems[0].mimeType.startsWith("video/") && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="flex size-10 items-center justify-center rounded-full bg-black/50">
                                    <Video className="size-5 text-white" />
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="grid grid-rows-2 gap-2">
                              {mediaItems.slice(1, 3).map((item, idx) => (
                                <div
                                  key={idx}
                                  className="relative overflow-hidden rounded-lg"
                                >
                                  <img
                                    src={item.thumbnailUrl}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                  {item.mimeType.startsWith("video/") && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                      <Video className="size-4 text-white" />
                                    </div>
                                  )}
                                  {idx === 1 && mediaItems.length > 3 && (
                                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 text-xl font-semibold text-white">
                                      +{mediaItems.length - 3}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>







                    ) : (
                      // Placeholder — cũng dùng aspect thay vì h-[360px]
                      <div className="mb-4 grid aspect-[16/9] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 p-2 dark:border-zinc-800 dark:bg-zinc-950">
                        <div className="flex items-center justify-center rounded-lg bg-zinc-200 dark:bg-zinc-900">
                          <div className="rounded-xl bg-zinc-300 p-4 dark:bg-zinc-800">
                            <ImageIcon className="size-7 text-indigo-500 dark:text-indigo-300" />
                          </div>
                        </div>
                        <div className="grid grid-rows-2 gap-2">
                          <div className="flex items-center justify-center rounded-lg bg-zinc-200 dark:bg-zinc-900">
                            <ImageIcon className="size-5 text-emerald-500 dark:text-emerald-300" />
                          </div>
                          <div className="flex items-center justify-center rounded-lg bg-zinc-200 dark:bg-zinc-900">
                            <ImageIcon className="size-5 text-amber-500 dark:text-amber-300" />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
                        {fmtPrice(price)}
                      </span>
                      {originalPrice && (
                        <span className="text-sm text-zinc-500 line-through">
                          {fmtPrice(originalPrice)}
                        </span>
                      )}
                    </div>

                    {specs.filter((s) => s.key && s.value).length > 0 && (
                      <div className="mb-3 grid grid-cols-2 gap-2">
                        {specs
                          .filter((s) => s.key && s.value)
                          .map((spec, idx) => (
                            <div
                              key={idx}
                              className="flex flex-col gap-0.5 rounded-xl border border-zinc-200 px-3 py-2.5 dark:border-zinc-800/60"
                            >
                              <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                                {spec.key}
                              </span>
                              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                {spec.value}
                              </span>
                            </div>
                          ))}
                      </div>
                    )}

                    {description && (
                      <p className="mb-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                        {description}
                      </p>
                    )}

                    {tags.length > 0 && (
                      <div className="mb-4 flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-zinc-300 px-2.5 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <footer className="flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                      {[
                        { icon: "👍", label: "0 cảm xúc" },
                        { icon: "💬", label: "0 bình luận" },
                        { icon: "↗️", label: "Chia sẻ" },
                        { icon: "🛡️", label: "Đánh giá & uy tín" },
                      ].map(({ icon, label }) => (
                        <span
                          key={label}
                          className="flex h-10 cursor-not-allowed items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-sm text-zinc-500 opacity-50 dark:border-zinc-700 dark:bg-zinc-950"
                        >
                          {icon} {label}
                        </span>
                      ))}
                    </footer>
                  </article>
                </div>
              </DialogContent>
            </Dialog>

            {/* Đăng bài / Cập nhật */}
            <Button
              size="sm"
              disabled={submitting || uploading}
              onClick={handleSubmit}
              className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              {submitting ? "Đang xử lý..." : isEditMode ? "Cập nhật" : "Đăng bài"}
            </Button>
          </div>
        </div>

        {/* Dialog xác nhận đăng bài (create mode) */}
        {!isEditMode && (
          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogContent className="max-w-[400px] border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <DialogHeader>
                <DialogTitle className="text-left text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  Xác nhận đăng bài
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Xác nhận đăng bài viết mới
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 text-center">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Bạn có chắc chắn muốn đăng bài viết này không?
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setConfirmOpen(false)}
                  className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Hủy
                </Button>
                <Button
                  onClick={handleConfirmSubmit}
                  className="bg-rose-600 text-white hover:bg-rose-700"
                >
                  Xác nhận
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Dialog xác nhận chỉnh sửa (edit mode) */}
        {isEditMode && (
          <Dialog open={moderationConfirmOpen} onOpenChange={setModerationConfirmOpen}>
            <DialogContent className="max-w-[400px] border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <DialogHeader>
                <DialogTitle className="text-left text-lg font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <AlertTriangle className="size-5 text-amber-500 dark:text-amber-400" />
                  Xác nhận chỉnh sửa
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Bài đăng bạn vừa chỉnh sửa sẽ cần kiểm duyệt lại trước khi hiển thị công khai.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4 text-center">
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Bài đăng bạn vừa chỉnh sửa sẽ cần kiểm duyệt lại trước khi hiển thị công khai. Bạn có đồng ý không?
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setModerationConfirmOpen(false)}
                  className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Hủy
                </Button>
                <Button
                  onClick={handleConfirmSubmit}
                  className="bg-rose-600 text-white hover:bg-rose-700"
                >
                  Đồng ý
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Dialog tạo địa chỉ mới */}
        <AddAddressDialog
          open={addAddressOpen}
          onOpenChange={setAddAddressOpen}
          onSuccess={async (newAddressId) => {
            setAddress(newAddressId);
            setAddAddressOpen(false);
            // Refresh addresses list
            if (user?.userId) {
              try {
                const addressRes = await getUserAddressesApi(user.userId);
                if (addressRes.data) setAddresses(addressRes.data);
              } catch (err) {
                console.error("Lỗi refresh địa chỉ:", err);
              }
            }
          }}
        />

        {/* Dialog slide xem ảnh/video */}
        <Dialog open={slideOpen} onOpenChange={setSlideOpen}>
          <DialogContent className="flex max-w-[90vw] items-center justify-center border-zinc-800 dark:bg-zinc-950 p-0">
            <DialogHeader className="sr-only">
              <DialogTitle>Xem ảnh</DialogTitle>
              <DialogDescription>Xem ảnh hoặc video trong bài đăng</DialogDescription>
            </DialogHeader>
            <div className="relative flex w-full items-center justify-center">
              {mediaItems.length > 0 &&
                (mediaItems[currentSlide].mimeType.startsWith("video/") ? (
                  <video
                    src={mediaItems[currentSlide].localUrl}
                    controls
                    autoPlay
                    className="max-h-[80vh] w-full object-contain"
                  />
                ) : (
                  <img
                    src={mediaItems[currentSlide].localUrl}
                    alt=""
                    className="max-h-[80vh] w-full object-contain"
                  />
                ))}
              {mediaItems.length > 1 && (
                <>
                  <button
                    onClick={prevSlide}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                  >
                    <ChevronLeft className="size-6" />
                  </button>
                  <button
                    onClick={nextSlide}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                  >
                    <ChevronRight className="size-6" />
                  </button>
                </>
              )}
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                {mediaItems.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      idx === currentSlide
                        ? "w-4 bg-white"
                        : "w-1.5 bg-white/40",
                    )}
                  />
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
