import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type PostStatus = "PENDING" | "APPROVED" | "REJECTED" | "SOLD"
type MediaType = "IMAGE" | "VIDEO"

interface ProfilePostImage {
  imageId: number
  mediaType: MediaType
  objectKey: string
  fileName: string
  sortOrder: number
}

interface ProfilePost {
  postId: number
  title: string
  categoryName: string
  brandName?: string
  price: number
  originalPrice?: number
  conditionGrade?: string
  status: PostStatus
  createdAt: string
  address: {
    province: string
    district: string
    ward?: string
  }
  images: ProfilePostImage[]
}

interface PostsListCardProps {
  posts: ProfilePost[]
}

function formatCurrency(value: number) {
  return `${value.toLocaleString("vi-VN")} đ`
}

function statusClasses(status: PostStatus) {
  if (status === "APPROVED") {
    return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
  }
  if (status === "PENDING") return "bg-amber-500/15 text-amber-300 ring-amber-500/30"
  if (status === "SOLD") return "bg-sky-500/15 text-sky-300 ring-sky-500/30"
  if (status === "REJECTED") return "bg-rose-500/15 text-rose-300 ring-rose-500/30"
  return "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30"
}

export function PostsListCard({ posts }: PostsListCardProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Danh sách bài đăng</CardTitle>
        <CardDescription className="text-zinc-500">Ánh xạ từ Post + PostImage + Address</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {posts.map((post) => {
          const firstImage = post.images.slice().sort((a, b) => a.sortOrder - b.sortOrder)[0]
          return (
            <article
              key={post.postId}
              className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-3 sm:flex-row"
            >
              <img
                src={firstImage?.objectKey}
                alt={post.title}
                className="h-28 w-full rounded-lg border border-zinc-700 object-cover sm:w-44"
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <p className="line-clamp-1 text-sm font-semibold text-zinc-100">{post.title}</p>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1",
                      statusClasses(post.status)
                    )}
                  >
                    {post.status}
                  </span>
                </div>
                <p className="text-xs text-zinc-400">
                  {post.categoryName}
                  {post.brandName ? ` • ${post.brandName}` : ""} • Condition {post.conditionGrade ?? "N/A"}
                </p>
                <div className="mt-2 flex flex-wrap items-end gap-2">
                  <p className="text-sm font-semibold text-zinc-100">{formatCurrency(post.price)}</p>
                  {post.originalPrice ? (
                    <p className="text-xs text-zinc-500 line-through">
                      {formatCurrency(post.originalPrice)}
                    </p>
                  ) : null}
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
