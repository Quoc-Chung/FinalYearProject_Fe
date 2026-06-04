import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Check, Loader2, UserCheck, UserPlus, Users, TrendingUp, Star, MapPin } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useAppSelector } from "@/store/index"
import { saveAuthRedirect } from "@/utils/auth/auth-redirect"

export interface FollowedUser {
  userId: number
  username: string
  avatar?: string
  fullName: string
  bio?: string
  location?: string
  joinedDate?: string
  trustScore?: number
  stats: {
    posts: number
    followers: number
    following: number
    sold: number // Used for rating
  }
  isOnline?: boolean
  recentPost?: {
    title: string
    price: string
    image?: string
  }
}

interface FollowInfoPanelProps {
  selectedUser?: FollowedUser | null
  isFollowing?: boolean
  isLoading?: boolean
  onFollowToggle?: () => void
  onUserClick?: (user: FollowedUser) => void
  onMessageClick?: (userId: number) => void
}

export function FollowInfoPanel({
  selectedUser,
  isFollowing = false,
  isLoading = false,
  onFollowToggle,
  onUserClick,
  onMessageClick,
}: FollowInfoPanelProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const handleFollowClick = () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để theo dõi người dùng");
      saveAuthRedirect({ type: "navigate", path: window.location.pathname });
      navigate("/sign-in");
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmFollow = () => {
    setShowConfirm(false);
    onFollowToggle?.();
  };

  const handleCancelFollow = () => {
    setShowConfirm(false);
  };

  if (!selectedUser) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800/50">
          <Users className="size-8 text-zinc-500" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-zinc-700 dark:text-zinc-200">
          Chọn người dùng
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Chọn một người dùng từ danh sách bên dưới để xem thông tin chi tiết
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Header Profile */}
      <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-6 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950">
        <div className="relative mx-auto mb-3 w-fit">
          <Avatar className="size-20 border-2 border-zinc-300 bg-zinc-100 text-2xl font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
            {selectedUser.avatar ? (
              <AvatarImage src={selectedUser.avatar} alt={selectedUser.username} />
            ) : null}
            <AvatarFallback>{selectedUser.username.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          {selectedUser.isOnline && (
            <span className="absolute bottom-1 right-1 size-4 rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-900" />
          )}
        </div>

        <p className="text-center text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {selectedUser.fullName || selectedUser.username}
        </p>
        <p className="mt-0.5 text-center text-xs text-zinc-600 dark:text-zinc-400">
          @{selectedUser.username}
        </p>

        {selectedUser.location && (
          <div className="mt-2 flex items-center justify-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
            <MapPin className="size-3.5" />
            {selectedUser.location}
          </div>
        )}

        {(selectedUser.trustScore || selectedUser.trustScore === 0) ? (
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {selectedUser.trustScore } điểm đánh giá
          </div>
        ) : null}

        {/* Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onMessageClick?.(selectedUser.userId)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Nhắn tin
          </button>
          <button
            type="button"
            onClick={handleFollowClick}
            disabled={isLoading}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
              isFollowing
                ? "border border-zinc-300 bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            } disabled:opacity-50`}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Đang xử lý...
              </>
            ) : isFollowing ? (
              <>
                <UserCheck className="size-3.5" />
                Đã theo dõi
              </>
            ) : (
              <>
                <UserPlus className="size-3.5" />
                Theo dõi
              </>
            )}
          </button>
        </div>
      </div>

{/* Hien thi thong tin cua nguoi dược chọn  */}
      {/* Stats Section */}
      <div className="space-y-4 px-4 py-4">
        <section>
          <p className="mb-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
            Thống kê
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-center gap-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="size-4" />
                {selectedUser.stats.posts}
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Bài đăng</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-center gap-1 text-xl font-bold text-blue-600 dark:text-blue-400">
                <Users className="size-4" />
                {selectedUser.stats.followers}
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Người theo dõi</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-center gap-1 text-xl font-bold text-purple-600 dark:text-purple-400">
                <UserCheck className="size-4" />
                {selectedUser.stats.following}
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Đang theo dõi</p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center justify-center gap-1 text-xl font-bold text-amber-600 dark:text-amber-400">
                <Star className="size-4 fill-amber-400" />
                {selectedUser.stats.sold > 0 ? selectedUser.stats.sold.toFixed(1) : "0.0"}
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Đánh giá</p>
            </div>
          </div>
        </section>

        {/* Recent Post Preview */}
        {selectedUser.recentPost && (
          <section>
            <p className="mb-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              Bài đăng gần đây
            </p>
            <div className="group cursor-pointer overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 transition-all hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900">
              {selectedUser.recentPost.image && (
                <div className="aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                  <img
                    src={selectedUser.recentPost.image}
                    alt={selectedUser.recentPost.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="p-3">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {selectedUser.recentPost.title}
                </p>
                <p className="mt-1 text-base font-semibold text-emerald-600 dark:text-emerald-400">
                  {selectedUser.recentPost.price}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Confirmation Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {isFollowing ? "Hủy theo dõi" : "Theo dõi"} {selectedUser.username}?
            </h3>
            <p className="mb-5 text-sm text-zinc-600 dark:text-zinc-400">
              {isFollowing
                ? `Bạn có chắc muốn hủy theo dõi ${selectedUser.username}? Bạn sẽ không nhận được thông báo từ họ nữa.`
                : `Bạn có chắc muốn theo dõi ${selectedUser.username}? Bạn sẽ nhận được thông báo khi họ đăng tin mới.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelFollow}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmFollow}
                disabled={isLoading}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  isFollowing
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                } disabled:opacity-50`}
              >
                {isFollowing ? "Hủy theo dõi" : "Theo dõi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
