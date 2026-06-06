import { useState, useEffect } from "react"
import {
  Heart,
  Loader2,
  MapPin,
  MessageSquare,
  Smartphone,
  UserCheck,
  UserPlus,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { SellerProfile } from "@/components/client/post/types"
import { useNavigate } from "react-router-dom"
import conversationAPI from "@/api/conversation/conversationAPI"
import { followUser, unfollowUser } from "@/api/user/userAPI"
import { checkIsFollowing } from "@/api/follow/followAPI"
import { toast } from "sonner"
import { useAppSelector } from "@/store/index"
import { saveAuthRedirect } from "@/utils/auth/auth-redirect"

type SellerInfoPanelProps = {
  seller: SellerProfile | null
  isLoading?: boolean
  isOwnPost?: boolean
}
function SellerInfoSkeleton() {
  return (
    <aside className="hidden w-[340px] shrink-0 xl:block">
      <div className="no-scrollbar sticky top-[50px] max-h-[calc(100vh-100px)] space-y-3 overflow-y-auto">
        {/* Seller info skeleton */}
        <section className="rounded-2xl bg-white p-4 dark:bg-zinc-900/60">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="size-11 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              </div>
            </div>

            <div className="flex gap-1.5">
              <div className="h-6 w-20 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-md bg-zinc-100 px-2 py-2 text-center dark:bg-zinc-800">
                  <div className="mx-auto h-5 w-8 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                  <div className="mx-auto mt-1 h-2 w-10 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="h-3 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>

            <div className="h-9 w-full animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700" />
          </div>
        </section>

        {/* Posts section skeleton */}
        <section className="rounded-2xl bg-white p-4 dark:bg-zinc-900/60">
          <div className="mb-2 flex items-center justify-between">
            <div className="h-3 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            <div className="h-3 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          </div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2 rounded-md bg-zinc-100 p-2 dark:bg-zinc-800">
                <div className="size-8 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="h-3 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                  <div className="h-3 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Categories & Rules skeleton */}
        <section className="rounded-2xl bg-white p-4 dark:bg-zinc-900/60">
          <div className="mb-3 h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="mb-4 grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-9 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700" />
            ))}
          </div>

          <div className="mb-3 h-3 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-2 rounded-md bg-zinc-100 px-2.5 py-2 dark:bg-zinc-800">
                <div className="size-5 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 flex-1 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              </div>
            ))}
          </div>

          <div className="my-3 h-px bg-zinc-200 dark:bg-zinc-700" />

          <div className="grid grid-cols-2 gap-1">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-6 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-700" />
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
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const currentUserId = useAppSelector((state) => state.auth.user?.userId)

  // Check isFollowing khi load
  useEffect(() => {
    if (!seller?.sellerUserId) return

    if (!isAuthenticated) {
      setFollowing(false)
      return
    }

    if (!currentUserId) {
      setFollowing(false)
      return
    }

    // Nếu là chính mình thì ẩn luôn (không hiển thị nút theo dõi)
    if (currentUserId === seller.sellerUserId) {
      setFollowing(false)
      return
    }

    checkIsFollowing(seller.sellerUserId)
      .then((isFollow) => setFollowing(isFollow))
      .catch(() => setFollowing(false))
  }, [seller?.sellerUserId, isAuthenticated, currentUserId])

  const handleMessageSeller = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để nhắn tin");
      saveAuthRedirect({ type: "navigate", path: window.location.pathname });
      navigate("/sign-in");
      return;
    }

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
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để theo dõi người bán");
      saveAuthRedirect({ type: "navigate", path: window.location.pathname });
      navigate("/sign-in");
      return;
    }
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

  return (
    <aside className="hidden w-[340px] shrink-0 xl:block">
      <div className="no-scrollbar sticky max-h-[calc(100vh-100px)]  overflow-y-auto">

        <section className="rounded-2xl bg-white p-4 mb-4 dark:bg-zinc-900/60">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Avatar
                className="size-11 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => navigate(`/user/${seller.sellerUserId}`)}
              >
                <AvatarImage src={seller.avatarUrl} alt={seller.name} />
                <AvatarFallback>{seller.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">{seller.name}</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{seller.subtitle}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-500">Tham gia {formatDate(seller.memberSince)}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {seller.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-md bg-zinc-100 px-2 py-2 text-center dark:bg-zinc-900"
                >
                  <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{stat.value}</p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 mt-6">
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
                  className="h-9 w-full rounded-lg bg-zinc-900 text-zinc-100 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  onClick={handleMessageSeller}
                  disabled={messaging}
                >
                  {messaging ? "Đang mở..." : "Nhắn tin người bán"}
                </Button>
                <Button
                  variant="outline"
                  className={`h-9 w-full rounded-lg border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 ${following ? "border-emerald-600/50 bg-emerald-600/10 cursor-not-allowed opacity-70" : "bg-zinc-100 dark:bg-zinc-900"
                    }`}
                  disabled={following || followLoading}
                  onClick={following ? undefined : handleFollowClick}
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

        <section className="rounded-2xl bg-white p-4 dark:bg-zinc-900/60">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold text-zinc-500 uppercase dark:text-zinc-400">Bài đăng của người bán</p>
            {seller.postSellerList && seller.postSellerList.length > 3 && (
              <button className="text-xs text-emerald-600 dark:text-emerald-300" type="button">
                Xem tất cả
              </button>
            )}
          </div>
          <div className="space-y-3 no-scrollbar max-h-[280px] overflow-y-auto">
            {seller.postSellerList && seller.postSellerList.length > 0 ? (
              seller.postSellerList.slice(0, 5).map((post, index) => (
                <div
                  key={index}
                  onClick={() => navigate(`/post/${post.postId}`)}
                  className="flex cursor-pointer items-start gap-3 rounded-xl bg-zinc-50 p-3 transition-all hover:bg-zinc-100 dark:bg-zinc-800/70 dark:hover:bg-zinc-800"
                >
                  {/* Thumbnail */}
                  <div className="relative shrink-0">
                    {post.thumbnailUrl ? (
                      <img
                        src={post.thumbnailUrl}
                        alt={post.title}
                        className="size-14 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="size-14 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center">
                        <Smartphone size={18} className="text-zinc-500" />
                      </div>
                    )}
                    {post.mediaType === "VIDEO" && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/30">
                        <div className="size-5 rounded-full bg-white/80 flex items-center justify-center">
                          <div className="size-0 border-4 border-transparent border-l-6 border-l-zinc-800 ml-0.5" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <p className="truncate text-xs font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                          {post.title}
                        </p>
                      </TooltipTrigger>
                      <TooltipContent side="left" className="max-w-[180px]">
                        {post.title}
                      </TooltipContent>
                    </Tooltip>
                    <p className="mt-0.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      {post.formattedPrice}
                    </p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Heart size={11} /> {post.countReaction}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare size={11} /> {post.countComment}
                      </span>
                      <span>{post.postedAt}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
                Chưa có bài đăng nào.
              </p>
            )}
          </div>
        </section>


      </div>

      {/* Follow Confirmation Dialog */}
      {showFollowConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/60">
          <div className="mx-4 w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
            <h3 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {following ? "Hủy theo dõi" : "Theo dõi"} {seller?.name}?
            </h3>
            <p className="mb-5 text-sm text-zinc-600 dark:text-zinc-400">
              {following
                ? `Bạn có chắc muốn hủy theo dõi ${seller?.name}? Bạn sẽ không nhận được thông báo từ họ nữa.`
                : `Bạn có chắc muốn theo dõi ${seller?.name}? Bạn sẽ nhận được thông báo khi họ đăng tin mới.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelFollow}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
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
