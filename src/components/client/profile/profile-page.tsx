import { CheckCircle2, Star } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import type { User } from "@/types/auth"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Pencil } from "lucide-react"

type PostStatus = "PENDING" | "APPROVED" | "REJECTED" | "SOLD"
type MediaType = "IMAGE" | "VIDEO"

type ProfileAddress = {
  addressId: number
  province: string
  district: string
  ward?: string
  addressLine?: string
  isDefault: boolean
}

type ProfilePostImage = {
  imageId: number
  mediaType: MediaType
  objectKey: string
  fileName: string
  sortOrder: number
}

type ProfilePost = {
  postId: number
  title: string
  categoryName: string
  brandName?: string
  price: number
  originalPrice?: number
  conditionGrade?: string
  status: PostStatus
  createdAt: string
  address: Pick<ProfileAddress, "province" | "district" | "ward">
  images: ProfilePostImage[]
}

const mockPosts: ProfilePost[] = [
  {
    postId: 501,
    title: "MacBook Pro M1 16GB/512GB - Ngoại hình 99%",
    categoryName: "Laptop / PC",
    brandName: "Apple",
    price: 20900000,
    originalPrice: 23500000,
    conditionGrade: "A",
    status: "APPROVED",
    createdAt: "2026-04-17 20:30",
    address: { province: "Hà Nội", district: "Cầu Giấy", ward: "Mai Dịch" },
    images: [
      { imageId: 1, mediaType: "IMAGE", objectKey: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=1200", fileName: "macbook-1.jpg", sortOrder: 1 },
      { imageId: 2, mediaType: "IMAGE", objectKey: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=1200", fileName: "macbook-2.jpg", sortOrder: 2 },
    ],
  },
  {
    postId: 502,
    title: "iPhone 14 Pro Max 256GB - Fullbox, pin 97%",
    categoryName: "Điện thoại",
    brandName: "Apple",
    price: 18500000,
    originalPrice: 22000000,
    conditionGrade: "A",
    status: "PENDING",
    createdAt: "2026-04-19 08:05",
    address: { province: "Hà Nội", district: "Đống Đa", ward: "Láng Hạ" },
    images: [
      { imageId: 3, mediaType: "IMAGE", objectKey: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200", fileName: "iphone-1.jpg", sortOrder: 1 },
    ],
  },
  {
    postId: 503,
    title: "Sony WH-1000XM5 - Đen nhám, còn bảo hành",
    categoryName: "Âm thanh",
    brandName: "Sony",
    price: 6200000,
    originalPrice: 7100000,
    conditionGrade: "A-",
    status: "SOLD",
    createdAt: "2026-04-13 16:20",
    address: { province: "Hà Nội", district: "Hai Bà Trưng", ward: "Phố Huế" },
    images: [
      { imageId: 4, mediaType: "IMAGE", objectKey: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1200", fileName: "sony-headphone.jpg", sortOrder: 1 },
    ],
  },
]

function formatCurrency(value: number) {
  return `${value.toLocaleString("vi-VN")} đ`
}

function statusClasses(status: User["status"]) {
  if (status === "ACTIVE") return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
  if (status === "BANNED") return "bg-rose-500/15 text-rose-300 ring-rose-500/30"
  return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30"
}

function postStatusClasses(status: PostStatus) {
  if (status === "APPROVED") return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
  if (status === "PENDING") return "bg-amber-500/15 text-amber-300 ring-amber-500/30"
  if (status === "SOLD") return "bg-sky-500/15 text-sky-300 ring-sky-500/30"
  if (status === "REJECTED") return "bg-rose-500/15 text-rose-300 ring-rose-500/30"
  return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30"
}

function ProfileOverviewSection({ currentUser, formValues, summary }: {
  currentUser: User
  formValues: { avatarUrl: string; fullName: string }
  summary: { approved: number; pending: number; sold: number; totalValue: number }
}) {
  return (
    <Card className="border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 py-5 text-zinc-100 ring-0">
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <Avatar className="size-16 border border-zinc-700">
            <AvatarImage src={formValues.avatarUrl || currentUser.avatarUrl || ""} alt={currentUser.fullName} />
            <AvatarFallback>{currentUser.fullName?.slice(0, 2).toUpperCase() || "U"}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">Hồ sơ cá nhân</p>
                <h1 className="truncate text-2xl font-semibold text-zinc-50">{currentUser.fullName}</h1>
              </div>
            
            </div>
            <p className="mt-1 text-sm text-zinc-400">{currentUser.bio || "Chưa có giới thiệu"}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", statusClasses(currentUser.status))}>
                <CheckCircle2 className="size-3.5" />
                {currentUser.status}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/30">
                <Star className="size-3.5" />
                {currentUser.trustScore} điểm uy tín
              </span>
            </div>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:w-[270px]">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="text-lg font-semibold text-zinc-100">{summary.approved}</p>
            <p className="text-xs text-zinc-500">Bài đã duyệt</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="text-lg font-semibold text-zinc-100">{summary.pending}</p>
            <p className="text-xs text-zinc-500">Đang chờ duyệt</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="text-lg font-semibold text-zinc-100">{summary.sold}</p>
            <p className="text-xs text-zinc-500">Đã bán</p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
            <p className="truncate text-lg font-semibold text-zinc-100">{formatCurrency(summary.totalValue)}</p>
            <p className="text-xs text-zinc-500">Tổng giá trị tin</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AccountInfoSection({ currentUser }: { currentUser: User }) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex justify-between w-full items-center"> 
        <CardTitle className="text-base text-zinc-50">Thông tin tài khoản</CardTitle>
        <Link to="/edit-profile">
                <Button variant="outline" size="sm" className="gap-1.5 border-zinc-700 text-zinc-300">
                  <Pencil className="size-3.5" />
                  Chỉnh sửa hồ sơ
                </Button>
              </Link>
        </div>
       
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2.5">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500">Tên người dùng</p>
          <p className="truncate text-sm text-zinc-100">{currentUser.fullName}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2.5">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500">Số điện thoại</p>
          <p className="truncate text-sm text-zinc-100">{currentUser.phone || "Chưa cập nhật"}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2.5">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500">Email</p>
          <p className="truncate text-sm text-zinc-100">{currentUser.email}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2.5">
          <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500">Trạng thái</p>
          <p className="truncate text-sm text-zinc-100">{currentUser.status}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function PostsListSection({ posts, postsLoading }: { posts: ProfilePost[]; postsLoading?: boolean }) {
  if (postsLoading) {
    return (
      <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
        <CardHeader>
          <Skeleton className="mb-1 h-5 w-40 bg-zinc-800" />
          <Skeleton className="h-3 w-64 bg-zinc-800" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 sm:flex-row">
              <Skeleton className="h-28 w-full rounded-lg bg-zinc-800 sm:w-44" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 bg-zinc-800" />
                <Skeleton className="h-3 w-1/2 bg-zinc-800" />
                <Skeleton className="h-4 w-24 bg-zinc-800" />
                <Skeleton className="h-3 w-40 bg-zinc-800" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Danh sách bài đăng</CardTitle>
        
      </CardHeader>
      <CardContent className="space-y-3">
        {posts.map((post) => {
          const firstImage = post.images.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0]
          return (
            <article key={post.postId} className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 sm:flex-row">
              <img src={firstImage?.objectKey} alt={post.title} className="h-28 w-full rounded-lg border border-zinc-700 object-cover sm:w-44" />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <p className="line-clamp-1 text-sm font-semibold text-zinc-100">{post.title}</p>
                  <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1", postStatusClasses(post.status))}>
                    {post.status}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  {post.categoryName}
                  {post.brandName ? ` • ${post.brandName}` : ""} • Condition {post.conditionGrade ?? "N/A"}
                </p>
                <div className="mt-2 flex flex-wrap items-end gap-2">
                  <p className="text-sm font-semibold text-zinc-100">{formatCurrency(post.price)}</p>
                  {post.originalPrice && (
                    <p className="text-xs text-zinc-500 line-through">{formatCurrency(post.originalPrice)}</p>
                  )}
                </div>
                <p className="mt-2 text-xs text-zinc-400">
                  Địa chỉ giao dịch: {post.address.ward ? `${post.address.ward}, ` : ""}
                  {post.address.district}, {post.address.province}
                </p>
              </div>
            </article>
          )
        })}
      </CardContent>
    </Card>
  )
}

function AddressSection({ profileAddress, isLoading }: { profileAddress: ProfileAddress | null; isLoading?: boolean }) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Địa chỉ mặc định</CardTitle>
        <CardDescription className="text-zinc-500">Ánh xạ từ Address</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-4">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-400" />
          </div>
        ) : profileAddress ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
              <MapPin className="size-4 text-zinc-400" />
              {profileAddress.province}
            </p>
            <p className="text-xs text-zinc-400">
              {profileAddress.addressLine ? `${profileAddress.addressLine}, ` : ""}
              {/* {profileAddress.ward ? `${profileAddress.ward}, ` : ""}
              {profileAddress.district} */}
            </p>
          </div>
        ) : (
          <p className="text-sm text-zinc-500">Chưa có địa chỉ mặc định.</p>
        )}
      </CardContent>
    </Card>
  )
}

function MediaSection({ posts }: { posts: ProfilePost[] }) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Media gần đây</CardTitle>
        <CardDescription className="text-zinc-500">Ảnh/video từ PostImage</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-2">
        {posts.flatMap((post) => post.images).slice(0, 6).map((media) => (
          <div key={media.imageId} className="group relative aspect-square overflow-hidden rounded-lg border border-zinc-800">
            <img src={media.objectKey} alt={media.fileName} className="h-full w-full object-cover transition group-hover:scale-105" />
            <span className="absolute right-1 bottom-1 rounded bg-zinc-950/80 px-1 py-0.5 text-[10px] text-zinc-200">
              {media.mediaType}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function SystemUpdateSection({ currentUser }: { currentUser: User }) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Cập nhật hệ thống</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-zinc-400">
        <p className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 size-4 text-emerald-400" />
          Hồ sơ được cập nhật lần cuối: {currentUser.updatedAt ? new Date(currentUser.updatedAt).toLocaleString("vi-VN") : "N/A"}
        </p>
        <p className="flex items-start gap-2">
          <Star className="mt-0.5 size-4 text-amber-400" />
          Nếu sai thông tin liên hệ, vui lòng chỉnh sửa trong phần cài đặt tài khoản.
        </p>
      </CardContent>
    </Card>
  )
}

export {
  ProfileOverviewSection,
  AccountInfoSection,
  PostsListSection,
  AddressSection,
  MediaSection,
  SystemUpdateSection,
  mockPosts,
}

export type { ProfilePost }
