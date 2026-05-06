"use client";

import { useState, useRef } from "react";
import {
  Flame,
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
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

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

export function HomeCreatePost() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [category, setCategory] = useState("Điện thoại & Tablet");
  const [condition, setCondition] = useState<ConditionGrade>("NEW");
  const [address, setAddress] = useState("123 Lê Lợi, Q.1, TP.HCM");
  const [tags, setTags] = useState<string[]>(["iphone14", "apple"]);
  const [tagInput, setTagInput] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const [slideOpen, setSlideOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([
    { key: "", value: "" },
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const addSpec = () => {
    setSpecs([...specs, { key: "", value: "" }]);
  };

  const updateSpec = (index: number, field: "key" | "value", val: string) => {
    const updated = [...specs];
    updated[index][field] = val;
    setSpecs(updated);
  };

  const removeSpec = (index: number) => {
    setSpecs(specs.filter((_, i) => i !== index));
  };

  const condLabel = CONDITIONS.find((c) => c.value === condition)?.label ?? "";

  const fmtPrice = (val: string) => {
    const n = parseInt(val) || 0;
    return n > 0 ? n.toLocaleString("vi-VN") + " ₫" : "—";
  };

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

  const handleMediaSelect = () => {
    fileInputRef.current?.click();
  };

  const openSlide = (index: number) => {
    setCurrentSlide(index);
    setSlideOpen(true);
  };

  const [mediaFiles, setMediaFiles] = useState<string[]>([]);
  // Thêm state lưu loại file .ảnh, video ,...
  const [mediaTypes, setMediaTypes] = useState<string[]>([]);

  // Thêm state lưu thumbnail(Ảnh thu nhỏ, ảnh đại diện của video )
  const [mediaThumbnails, setMediaThumbnails] = useState<string[]>([]);

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % mediaFiles.length);
  const prevSlide = () =>
    setCurrentSlide(
      (prev) => (prev - 1 + mediaFiles.length) % mediaFiles.length,
    );

  // Hàm generate thumbnail từ video
  const generateVideoThumbnail = (url: string): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.src = url;
      video.crossOrigin = "anonymous";
      video.muted = true;
      video.playsInline = true;
      video.currentTime = 1; // lấy frame ở giây thứ 1

      video.addEventListener("seeked", () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext("2d")?.drawImage(video, 0, 0);
        resolve(canvas.toDataURL("image/jpeg"));
        video.remove();
      });

      video.addEventListener("error", () => {
        resolve(""); // fallback nếu lỗi
      });

      video.load();
    });
  };

  // Sửa handleFileChange — generate thumbnail cho video
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newUrls: string[] = [];
      const newTypes: string[] = [];
      const newThumbnails: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const url = URL.createObjectURL(files[i]);
        const type = files[i].type;
        newUrls.push(url);
        newTypes.push(type);

        if (type.startsWith("video/")) {
          const thumb = await generateVideoThumbnail(url);
          newThumbnails.push(thumb);
        } else {
          newThumbnails.push(url); // ảnh thì dùng chính nó
        }
      }

      setMediaFiles((prev) => [...prev, ...newUrls].slice(0, 10));
      setMediaTypes((prev) => [...prev, ...newTypes].slice(0, 10));
      setMediaThumbnails((prev) => [...prev, ...newThumbnails].slice(0, 10));
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Sửa removeMedia
  const removeMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
    setMediaTypes((prev) => prev.filter((_, i) => i !== index));
    setMediaThumbnails((prev) => prev.filter((_, i) => i !== index));
  };
  return (
    <section className="w-full max-w-[720px] space-y-4">
      <div className="rounded-2xl border border-zinc-700/50 bg-zinc-900 p-5">
        {/* Header */}
        <div className="mb-4 flex items-center gap-2 text-rose-300">
          <Flame className="size-4" />
          <p className="text-xs font-semibold uppercase tracking-widest">
            Tạo bài viết
          </p>
        </div>

        {/* Tiêu đề */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
            Tiêu đề <span className="text-rose-400">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: iPhone 14 Pro Max 256GB Deep Purple..."
            className="border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600"
          />
        </div>

        {/* Danh mục + Thương hiệu */}
        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Danh mục <span className="text-rose-400">*</span>
            </label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="border-zinc-700 bg-zinc-950 text-zinc-100">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Điện thoại & Tablet">
                  Điện thoại & Tablet
                </SelectItem>
                <SelectItem value="Laptop">Laptop</SelectItem>
                <SelectItem value="Phụ kiện">Phụ kiện</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Thương hiệu
            </label>
            <Select>
              <SelectTrigger className="border-zinc-700 bg-zinc-950 text-zinc-100">
                <SelectValue placeholder="Chọn thương hiệu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="apple">Apple</SelectItem>
                <SelectItem value="samsung">Samsung</SelectItem>
                <SelectItem value="sony">Sony</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Giá */}
        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Giá bán <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                ₫
              </span>
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="border-zinc-700 bg-zinc-950 pl-7 text-zinc-100"
                placeholder="0"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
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
                className="border-zinc-700 bg-zinc-950 pl-7 text-zinc-100"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* Tình trạng */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
            Tình trạng <span className="text-rose-400">*</span>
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
                    : "border-zinc-700 bg-zinc-950 hover:border-zinc-500",
                )}
              >
                <span
                  className={cn(
                    "block text-xs font-medium",
                    condition === c.value
                      ? "text-emerald-300"
                      : "text-zinc-300",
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
          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
            Mô tả
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả chi tiết tình trạng, phụ kiện đi kèm, lý do bán..."
            className="border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-600"
            rows={3}
          />
        </div>

        {/* Địa chỉ */}
        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
            Địa chỉ
          </label>
          <Select value={address} onValueChange={setAddress}>
            <SelectTrigger className="border-zinc-700 bg-zinc-950 text-zinc-100">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="123 Lê Lợi, Q.1, TP.HCM">
                123 Lê Lợi, Q.1, TP.HCM
              </SelectItem>
              <SelectItem value="456 Nguyễn Huệ, Q.1, TP.HCM">
                456 Nguyễn Huệ, Q.1, TP.HCM
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tags */}
        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
            Tags
          </label>
          <div
            className="flex min-h-[40px] cursor-text flex-wrap gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5"
            onClick={() => document.getElementById("tagInput")?.focus()}
          >
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="gap-1 bg-indigo-900/40 text-indigo-300 hover:bg-indigo-900/60"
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
              className="min-w-[80px] bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {TAG_SUGGESTIONS.filter((s) => !tags.includes(s)).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setTags((prev) => [...prev, s])}
                className="flex items-center gap-1 rounded-full border border-zinc-700 px-2.5 py-0.5 text-xs text-zinc-400 hover:border-indigo-500 hover:text-indigo-300"
              >
                <Plus className="size-2.5" /> {s}
              </button>
            ))}
          </div>
        </div>

        {/* Thông tin bổ sung */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">
          <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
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
                  className="flex-1 border-zinc-700 bg-zinc-900 text-zinc-100 placeholder:text-zinc-600"
                />
                <Input
                  value={spec.value}
                  onChange={(e) => updateSpec(index, "value", e.target.value)}
                  placeholder="Giá trị (VD: 200g)"
                  className="flex-1 border-zinc-700 bg-zinc-900 text-zinc-100 placeholder:text-zinc-600"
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
              className="mt-2 gap-1.5 border-zinc-700 text-zinc-400 hover:border-indigo-500 hover:text-indigo-300"
            >
              <Plus className="size-3.5" />
              Thêm thuộc tính
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-zinc-800 pt-3">
          {/* Đính kèm ảnh/video */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleMediaSelect}
              className="gap-1.5 border-zinc-700 text-zinc-300 hover:border-indigo-500 hover:text-indigo-300"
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
            {mediaFiles.length > 0 && (
              <div className="flex items-center gap-1">
                {/* Thumbnail bar ở footer */}
                {mediaFiles.slice(0, 3).map((url, idx) => (
                  <div
                    key={idx}
                    className="group relative size-10 overflow-hidden rounded-lg border border-zinc-700"
                  >
                    <div
                      onClick={() => openSlide(idx)}
                      className="size-full cursor-pointer"
                    >
                      {mediaThumbnails[idx] ? (
                        <div className="relative size-full">
                          <img
                            src={mediaThumbnails[idx]}
                            alt=""
                            className="size-full object-cover"
                          />
                          {/* Icon play overlay nếu là video */}
                          {mediaTypes[idx]?.startsWith("video/") && (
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
                        removeMedia(idx);
                      }}
                      className="absolute right-0 top-0 hidden size-4 items-center justify-center rounded-bl-md bg-black/70 group-hover:flex"
                    >
                      <X className="size-2.5 text-white" />
                    </button>
                  </div>
                ))}
                {mediaFiles.length > 3 && (
                  <div className="flex size-10 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 text-xs text-zinc-400">
                    +{mediaFiles.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 ">
            {/* Dialog xem trước */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-zinc-700 text-zinc-300 hover:border-indigo-500 hover:text-indigo-300"
                >
                  {previewOpen ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                  Xem trước
                </Button>
              </DialogTrigger>
              <DialogContent
                className="!w-[756px] !max-w-[calc(100%-2rem)] border-zinc-800 bg-zinc-950 p-0"
                style={{ transform: "translate(calc(-5% ), 0)" }}
              >
                <DialogHeader className="border-b border-zinc-800 px-4 py-3">
                  <DialogTitle className="flex items-center gap-2 text-sm text-zinc-200">
                    <Eye className="size-4 text-indigo-400" />
                    Xem trước bài đăng
                  </DialogTitle>
                </DialogHeader>

                <div className="max-h-[80vh] overflow-y-auto p-4">
                  {/* Banner thông báo */}
                  <div className="mb-4 flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-300">
                    <Eye className="size-3.5 shrink-0" />
                    Đây là bản xem trước — bài chưa được đăng
                  </div>

                  {/* PostCard preview */}
                  <article className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.8)]">
                    {/* Header */}
                    <header className="mb-3 flex items-center gap-3">
                      <Avatar className="size-8 border border-zinc-700/80">
                        <AvatarFallback className="bg-indigo-900 text-xs text-indigo-200">
                          NT
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-semibold text-zinc-100">
                          {category || "Danh mục"}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-zinc-400">
                          <MapPin className="size-3" />
                          {address || "Chưa chọn địa chỉ"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {condLabel && (
                          <span className="rounded-full bg-indigo-500/10 border border-indigo-500/30 px-2.5 py-1 text-[11px] font-medium text-indigo-300">
                            {condLabel}
                          </span>
                        )}
                        <Badge
                          variant="outline"
                          className="rounded-full border-emerald-500/40 text-xs text-emerald-300"
                        >
                          Đang bán
                        </Badge>
                      </div>
                    </header>

                    {/* Tiêu đề */}
                    <h2 className="mb-3 text-[22px] font-semibold leading-[1.35] text-zinc-50">
                      {title || "Tiêu đề bài đăng"}
                    </h2>

                    {/* Ảnh / placeholder */}
                    {mediaFiles.length > 0 ? (
                      <div className="mb-4 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                        {/* Preview grid trong Dialog xem trước — thay mediaFiles[0] → mediaThumbnails[0] */}
                        {mediaFiles.length === 1 ? (
                          <div className="relative h-[360px] w-full">
                            <img
                              src={mediaThumbnails[0]}
                              alt=""
                              className="h-full w-full object-contain"
                            />
                            {mediaTypes[0]?.startsWith("video/") && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div className="flex size-12 items-center justify-center rounded-full bg-black/50">
                                  <Video className="size-6 text-white" />
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 p-2">
                            {/* Ảnh chính */}
                            <div className="relative overflow-hidden rounded-lg">
                              <img
                                src={mediaThumbnails[0]}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                              {mediaTypes[0]?.startsWith("video/") && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="flex size-10 items-center justify-center rounded-full bg-black/50">
                                    <Video className="size-5 text-white" />
                                  </div>
                                </div>
                              )}
                            </div>
                            {/* Ảnh phụ */}
                            <div className="grid grid-rows-2 gap-2">
                              {mediaThumbnails.slice(1, 3).map((thumb, idx) => (
                                <div
                                  key={idx}
                                  className="relative overflow-hidden rounded-lg"
                                >
                                  <img
                                    src={thumb}
                                    alt=""
                                    className="size-full object-cover"
                                  />
                                  {mediaTypes[idx + 1]?.startsWith(
                                    "video/",
                                  ) && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                      <Video className="size-4 text-white" />
                                    </div>
                                  )}
                                  {idx === 1 && mediaFiles.length > 3 && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-semibold text-white">
                                      +{mediaFiles.length - 2}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-2">
                        <div className="flex items-center justify-center rounded-lg bg-zinc-900">
                          <div className="rounded-xl bg-zinc-800 p-4">
                            <ImageIcon className="size-7 text-indigo-300" />
                          </div>
                        </div>
                        <div className="grid grid-rows-2 gap-2">
                          <div className="flex items-center justify-center rounded-lg bg-zinc-900">
                            <ImageIcon className="size-5 text-emerald-300" />
                          </div>
                          <div className="flex items-center justify-center rounded-lg bg-zinc-900">
                            <ImageIcon className="size-5 text-amber-300" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Giá + tình trạng */}
                    <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-2xl font-semibold text-emerald-400">
                        {fmtPrice(price)}
                      </span>
                      {originalPrice && (
                        <span className="text-sm text-zinc-500 line-through">
                          {fmtPrice(originalPrice)}
                        </span>
                      )}
                    </div>

                    <div className="mb-3 grid grid-cols-2 gap-2">
                      {specs
                        .filter((s) => s.key && s.value)
                        .map((spec, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col gap-0.5 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5"
                          >
                            <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                              {spec.key}
                            </span>
                            <span className="text-sm font-medium text-zinc-100">
                              {spec.value}
                            </span>
                          </div>
                        ))}
                    </div>

                    {/* Mô tả */}
                    {description && (
                      <p className="mb-2 text-sm leading-relaxed text-zinc-200">
                        {description}
                      </p>
                    )}

                    {/* Tags */}
                    {tags.length > 0 && (
                      <div className="mb-4 flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer actions — disabled vì chỉ là preview */}
                    <footer className="flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-3">
                      {[
                        { icon: "👍", label: "0" },
                        { icon: "💬", label: "0 bình luận" },
                        { icon: "↗️", label: "Chia sẻ" },
                        { icon: "🛡️", label: "Đánh giá & uy tín" },
                      ].map(({ icon, label }) => (
                        <span
                          key={label}
                          className="flex h-10 cursor-not-allowed items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-950 px-4 text-sm text-zinc-500 opacity-50"
                        >
                          {icon} {label}
                        </span>
                      ))}
                    </footer>
                  </article>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              size="sm"
              onClick={() => setConfirmOpen(true)}
              className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700"
            >
              <Send className="size-3.5" />
              Đăng bài
            </Button>
          </div>
        </div>

        {/* Dialog xác nhận đăng bài */}
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent className="max-w-[400px] border-zinc-800 bg-zinc-950">
            <DialogHeader>
              <DialogTitle className="text-left text-lg font-semibold text-zinc-100">
                Xác nhận đăng bài
              </DialogTitle>
            </DialogHeader>
            <div className="py-4 text-center">
              <p className="text-sm text-zinc-400">
                Bạn có chắc chắn muốn đăng bài viết này không?
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setConfirmOpen(false)}
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              >
                Hủy
              </Button>
              <Button
                onClick={() => {
                  setConfirmOpen(false);
                  alert("Đăng bài thành công!");
                }}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                Xác nhận
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Dialog xem trước ảnh/video */}
        <Dialog open={slideOpen} onOpenChange={setSlideOpen}>
          <DialogContent className="flex max-w-[90vw] items-center justify-center border-zinc-800 bg-zinc-950 p-0">
            <div className="relative flex w-full items-center justify-center">
              {mediaFiles.length > 0 &&
                (mediaTypes[currentSlide]?.startsWith("video/") ? (
                  <video
                    src={mediaFiles[currentSlide]}
                    controls
                    autoPlay
                    className="max-h-[80vh] w-full object-contain"
                  />
                ) : (
                  <img
                    src={mediaFiles[currentSlide]}
                    alt=""
                    className="max-h-[80vh] w-full object-contain"
                  />
                ))}
              {mediaFiles.length > 1 && (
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
                {mediaFiles.map((_, idx) => (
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
