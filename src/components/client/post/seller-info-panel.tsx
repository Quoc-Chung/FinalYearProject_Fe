import { useState } from "react"
import {
  Camera,
  Gamepad2,
  Laptop2,
  Loader2,
  MapPin,
  ShieldCheck,
  Smartphone,
  UserCheck,
  UserPlus,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { posts } from "@/components/client/post/mock-data"
import type { SellerProfile } from "@/components/client/post/types"
import { useNavigate } from "react-router-dom"
import conversationAPI from "@/api/conversation/conversationAPI"
import { followUser, unfollowUser } from "@/api/user/userAPI"
import { toast } from "sonner"

type SellerInfoPanelProps = {
  seller: SellerProfile | null
  isLoading?: boolean
  isOwnPost?: boolean
}

const featuredCategories = [
  { label: "Điện thoại", icon: Smartphone },
  { label: "Laptop / PC", icon: Laptop2 },
  { label: "Máy ảnh", icon: Camera },
  { label: "Gaming", icon: Gamepad2 },
]

const communityRules = [
  "Thông tin sản phẩm phải trung thực, đúng tình trạng thực tế",
  "Giá đăng phải hợp lý, không thổi phồng hay gây hiểu nhầm",
  "Không đăng hàng giả, hàng nhái, hàng không rõ nguồn gốc",
  "Giao dịch văn minh, tôn trọng lẫn nhau",
]

const supportLinks = [
  "Hướng dẫn đăng bài",
  "Báo cáo vi phạm",
  "Chính sách giao dịch",
  "Liên hệ admin",
]

function SellerInfoSkeleton() {
  return (
    <aside className="hidden w-[340px] shrink-0 xl:block">
      <div className="no-scrollbar sticky top-[76px] max-h-[calc(100vh-100px)] space-y-3 overflow-y-auto">
        {/* Seller info skeleton */}
        <section className="rounded-2xl bg-zinc-900/60 p-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="size-11 animate-pulse rounded-full bg-zinc-800" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-24 animate-pulse rounded bg-zinc-800" />
                <div className="h-3 w-32 animate-pulse rounded bg-zinc-800" />
                <div className="h-3 w-20 animate-pulse rounded bg-zinc-800" />
              </div>
            </div>

            <div className="flex gap-1.5">
              <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-800" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-zinc-800" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-md bg-zinc-900 px-2 py-2 text-center">
                  <div className="mx-auto h-5 w-8 animate-pulse rounded bg-zinc-800" />
                  <div className="mx-auto mt-1 h-2 w-10 animate-pulse rounded bg-zinc-800" />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-zinc-800" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-zinc-800" />
            </div>

            <div className="h-9 w-full animate-pulse rounded-lg bg-zinc-800" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-zinc-800" />
          </div>
        </section>

        {/* Posts section skeleton */}
        <section className="rounded-2xl bg-zinc-900/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="h-3 w-32 animate-pulse rounded bg-zinc-800" />
            <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2 rounded-md bg-zinc-900 p-2">
                <div className="size-8 animate-pulse rounded bg-zinc-800" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="h-3 w-full animate-pulse rounded bg-zinc-800" />
                  <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Categories & Rules skeleton */}
        <section className="rounded-2xl bg-zinc-900/60 p-4">
          <div className="mb-3 h-3 w-24 animate-pulse rounded bg-zinc-800" />
          <div className="mb-4 grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-9 animate-pulse rounded-lg bg-zinc-800" />
            ))}
          </div>

          <div className="mb-3 h-3 w-32 animate-pulse rounded bg-zinc-800" />
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-2 rounded-md bg-zinc-900 px-2.5 py-2">
                <div className="size-5 animate-pulse rounded-full bg-zinc-800" />
                <div className="h-3 flex-1 animate-pulse rounded bg-zinc-800" />
              </div>
            ))}
          </div>

          <div className="my-3 h-px bg-zinc-800" />

          <div className="grid grid-cols-2 gap-1">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-6 animate-pulse rounded-md bg-zinc-800" />
            ))}
          </div>
        </section>
      </div>
    </aside>
  )
}

export function SellerInfoPanel({ seller, isLoading, isOwnPost }: SellerInfoPanelProps) {
  const navigate = useNavigate()
  const [messaging, setMessaging] = useState(false)
  const [following, setFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [showFollowConfirm, setShowFollowConfirm] = useState(false)

  const handleMessageSeller = async () => {
    console.log("DEBUG seller:", seller);
    console.log("DEBUG seller.sellerUserId:", seller?.sellerUserId);

    if (!seller?.sellerUserId) {
      toast.error("Không thể nhắn tin: thiếu thông tin người bán")
      return
    }

    setMessaging(true)
    try {
      let conversationId: number

      // Check if conversation exists
      console.log("DEBUG calling checkExists with:", seller.sellerUserId);
      const checkRes = await conversationAPI.checkExists(seller.sellerUserId)
      console.log("DEBUG checkRes:", checkRes);

      // Backend trả về array: [ConversationResponse] hoặc rỗng []
      if (
        checkRes.data &&
        Array.isArray(checkRes.data) &&
        checkRes.data.length > 0 &&
        checkRes.data[0] !== null
      ) {
        // Conversation exists, use the first one
        conversationId = checkRes.data[0].conversationId
      } else {
        // No conversation, create new one
        console.log("DEBUG: No conversation found, creating new one");
        const createRes = await conversationAPI.create(seller.sellerUserId)
        console.log("DEBUG createRes:", createRes);

        if (
          createRes.data &&
          Array.isArray(createRes.data) &&
          createRes.data.length > 0 &&
          createRes.data[0] !== null
        ) {
          conversationId = createRes.data[0].conversationId
        } else {
          throw new Error("Không thể tạo cuộc trò chuyện")
        }
      }

      console.log("DEBUG conversationId:", conversationId);
      navigate("/messages", {
        state: {
          selectedConversation: String(conversationId),
          selectedUserId: seller.sellerUserId,
        }

      })
    } catch (error) {
      console.error("Lỗi khi mở tin nhắn:", error)
      toast.error("Không thể mở tin nhắn. Vui lòng thử lại.")
    } finally {
      setMessaging(false)
    }
  }

  const handleFollowClick = () => {
    setShowFollowConfirm(true)
  }

  const handleConfirmFollow = async () => {
    if (!seller?.sellerUserId) return

    setShowFollowConfirm(false)
    setFollowLoading(true)
    try {
      if (following) {
        await unfollowUser(seller.sellerUserId)
        setFollowing(false)
        toast.success("Đã hủy theo dõi")
      } else {
        await followUser(seller.sellerUserId)
        setFollowing(true)
        toast.success("Đã theo dõi")
      }
    } catch (error) {
      console.error("Lỗi khi theo dõi:", error)
      toast.error("Không thể thực hiện. Vui lòng thử lại.")
    } finally {
      setFollowLoading(false)
    }
  }

  const handleCancelFollow = () => {
    setShowFollowConfirm(false)
  }

  if (isLoading || !seller) {
    return <SellerInfoSkeleton />
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ""
    const date = new Date(dateStr)
    return date.toLocaleDateString("vi-VN", { month: "short", year: "numeric" })
  }

  const formatPrice = (price: string | number) => {
    const num = typeof price === "string" ? parseFloat(price) : price
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(num)
  }

  return (
    <aside className="hidden w-[340px] shrink-0 xl:block">
      <div className="no-scrollbar sticky top-[76px] max-h-[calc(100vh-100px)] space-y-3 overflow-y-auto">

        <section className="rounded-2xl bg-zinc-900/60 p-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Avatar className="size-11">
                <AvatarImage src={seller.avatarUrl} alt={seller.name} />
                <AvatarFallback>{seller.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-zinc-100">{seller.name}</p>
                <p className="text-xs text-zinc-400">{seller.subtitle}</p>
                <p className="text-xs text-zinc-500">Tham gia {formatDate(seller.memberSince)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {seller.verified ? (
                <span className="rounded-full bg-emerald-600/20 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                  <ShieldCheck className="mr-1 inline size-3" />
                  Đã xác minh
                </span>
              ) : null}
              {seller.topSeller ? (
                <span className="rounded-full bg-amber-500/20 px-2 py-1 text-[10px] font-semibold text-amber-300">
                  Top seller
                </span>
              ) : null}
              <span className="rounded-full bg-blue-500/20 px-2 py-1 text-[10px] font-semibold text-blue-300">
                {seller.totalDeals} giao dịch
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {seller.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-md bg-zinc-900 px-2 py-2 text-center"
                >
                  <p className="text-lg font-semibold text-zinc-100">{stat.value}</p>
                  <p className="text-[10px] text-zinc-400">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-xs text-zinc-400 mt-6">
              <p>
                <MapPin className="mr-1 inline size-3.5" />
                {seller.location}
              </p>
              <p>

              </p>
            </div>

            {!isOwnPost && (
              <>
                <Button
                  className="h-9 w-full rounded-lg bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                  onClick={handleMessageSeller}
                  disabled={messaging}
                >
                  {messaging ? "Đang mở..." : "Nhắn tin người bán"}
                </Button>
                <Button
                  variant="outline"
                  className={`h-9 w-full rounded-lg border-zinc-700 text-zinc-200 hover:bg-zinc-800 ${following ? "border-emerald-600/50 bg-emerald-600/10" : "bg-zinc-900"
                    }`}
                  onClick={handleFollowClick}
                  disabled={followLoading}
                >
                  {followLoading ? (
                    <Loader2 className="size-4 mr-2 animate-spin" />
                  ) : following ? (
                    <UserCheck className="size-4 mr-2" />
                  ) : (
                    <UserPlus className="size-4 mr-2" />
                  )}
                  {following ? "Đã theo dõi" : "Theo dõi"}
                </Button>
              </>
            )}
          </div>
        </section>

        <section className="rounded-2xl bg-zinc-900/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold text-zinc-400 uppercase">Bài đăng của người bán</p>
            <button className="text-xs text-emerald-300" type="button">
              Xem tất cả
            </button>
          </div>
          <div className="space-y-2">
            {seller.postSellerList && seller.postSellerList.length > 0 ? (
              seller.postSellerList.slice(0, 3).map((post, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 rounded-md bg-zinc-900 p-2"
                >
                  <div className="grid size-8 place-items-center rounded bg-zinc-800">
                    📱
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-200">{post.title}</p>
                    <p className="text-xs font-semibold text-emerald-400">{formatPrice(post.price)}</p>
                  </div>
                </div>
              ))
            ) : (
              posts.slice(0, 3).map((post) => (
                <div
                  key={post.id}
                  className="flex items-center gap-2 rounded-md bg-zinc-900 p-2"
                >
                  <div className="grid size-8 place-items-center rounded bg-zinc-800">
                    📱
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-200">{post.title}</p>
                    <p className="text-xs font-semibold text-emerald-400">{post.price}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl bg-zinc-900/60 p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold text-zinc-400 uppercase">Danh mục bài đăng</p>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2">
            {featuredCategories.map((category) => (
              <button
                key={category.label}
                type="button"
                className="flex items-center gap-2 rounded-lg bg-zinc-900 px-3 py-2 text-left text-xs text-zinc-200 transition-colors hover:bg-zinc-800"
              >
                <category.icon className="size-4 text-emerald-300" />
                <span>{category.label}</span>
              </button>
            ))}
          </div>

          <div className="mb-3">
            <p className="text-xs font-semibold text-zinc-400 uppercase">Quy định cộng đồng</p>
          </div>
          <div className="space-y-2.5">
            {communityRules.map((rule, index) => (
              <div
                key={rule}
                className="flex items-start gap-2 rounded-md bg-zinc-900 px-2.5 py-2"
              >
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-[11px] font-semibold text-zinc-200">
                  {index + 1}
                </span>
                <p className="text-xs leading-5 text-zinc-300">{rule}</p>
              </div>
            ))}
          </div>

          <div className="my-3 h-px bg-zinc-800" />

          <div className="grid grid-cols-2 gap-1 text-xs">
            {supportLinks.map((link) => (
              <button
                key={link}
                type="button"
                className="rounded-md px-2 py-1.5 text-left text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-200"
              >
                {link}
              </button>
            ))}
          </div>

          <p className="mt-3 text-[11px] leading-5 text-zinc-500">
            TechCycle - Ra mắt T5 2026 - Công khai
          </p>
        </section>
      </div>

      {/* Follow Confirmation Dialog */}
      {showFollowConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold text-zinc-100">
              {following ? "Hủy theo dõi" : "Theo dõi"} {seller?.name}?
            </h3>
            <p className="mb-5 text-sm text-zinc-400">
              {following
                ? `Bạn có chắc muốn hủy theo dõi ${seller?.name}? Bạn sẽ không nhận được thông báo từ họ nữa.`
                : `Bạn có chắc muốn theo dõi ${seller?.name}? Bạn sẽ nhận được thông báo khi họ đăng tin mới.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelFollow}
                className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-300 transition hover:bg-zinc-800"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmFollow}
                disabled={followLoading}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${following
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                  } disabled:opacity-50`}
              >
                {following ? "Hủy theo dõi" : "Theo dõi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
