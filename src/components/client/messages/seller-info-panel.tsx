import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Check, MapPin, Loader2, UserCheck, UserPlus } from "lucide-react"
import { useState } from "react"

interface SellerInfoPanelProps {
  username: string
  avatar?: string
  joinDate: string
  trustScore: string
  stats: {
    sold: number
    active: number
    responseRate: string
    responseTime: string
  }
  listings: {
    title: string
    price: string
    status: string
    emoji: string
  }[]
  meetLocation: {
    name: string
    address: string
  }
  sharedImages: string[]
  notes: string[]
  userId?: number
  isFollowing?: boolean
  isLoading?: boolean
  onFollowToggle?: () => void
}

export function SellerInfoPanel({
  username,
  avatar,
  joinDate,
  trustScore,
  stats,
  listings,
  meetLocation,
  sharedImages,
  notes,
  isFollowing = false,
  isLoading = false,
  onFollowToggle,
}: SellerInfoPanelProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleFollowClick = () => {
    setShowConfirm(true);
  };

  const handleConfirmFollow = () => {
    setShowConfirm(false);
    onFollowToggle?.();
  };

  const handleCancelFollow = () => {
    setShowConfirm(false);
  };
  return (
    <aside className="hidden min-h-0 overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 xl:flex xl:flex-col h-[90vh]">
      <div className="border-b border-zinc-800 bg-linear-to-b from-zinc-900 to-zinc-950 px-5 py-6 text-center">
        <Avatar className="mx-auto mb-2 size-16 bg-zinc-800 text-xl font-semibold text-zinc-100">
          {avatar ? (
            <AvatarImage src={avatar} alt={username} />
          ) : null}
          <AvatarFallback>{username.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <p className="text-sm font-semibold text-zinc-100">{username}</p>
        <p className="mt-1 text-xs text-zinc-400">{joinDate}</p>
        <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-200">
          <Check className="size-3.5" />
          {trustScore}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-2 py-1.5 text-xs text-zinc-200 transition hover:bg-zinc-800"
          >
            <UserCheck className="size-3.5" />
            Trang cá nhân
          </button>
          <button
            type="button"
            onClick={handleFollowClick}
            disabled={isLoading}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              isFollowing
                ? "border border-zinc-600 bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                : "bg-zinc-100 text-zinc-900 hover:bg-zinc-300"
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

      <div className="space-y-5 px-4 py-4">
        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">Thống kê</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
              <p className="text-2xl font-semibold text-zinc-100">{stats.sold}</p>
              <p className="text-[11px] text-zinc-500">Đã bán</p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
              <p className="text-2xl font-semibold text-zinc-100">{stats.active}</p>
              <p className="text-[11px] text-zinc-500">Đang bán</p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
              <p className="text-2xl font-semibold text-zinc-100">{stats.responseRate}</p>
              <p className="text-[11px] text-zinc-500">Phản hồi</p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
              <p className="text-2xl font-semibold text-zinc-100">{stats.responseTime}</p>
              <p className="text-[11px] text-zinc-500">Thời gian TL</p>
            </div>
          </div>
        </section>

        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">Đang rao bán</p>
          <div className="space-y-2">
            {listings.map((item, index) => (
              <button
                key={index}
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-zinc-900"
              >
                <div className="grid size-10 place-items-center rounded-lg border border-zinc-700 bg-zinc-800 text-lg">
                  {item.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-zinc-100">{item.title}</p>
                  <p className="text-xs font-semibold text-zinc-300">{item.price}</p>
                </div>
                <span className="rounded-full bg-zinc-700 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                  {item.status}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">Địa điểm gặp</p>
          <div className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900 p-3">
            <MapPin className="mt-0.5 size-4 text-zinc-300" />
            <div>
              <p className="text-xs font-semibold text-zinc-100">{meetLocation.name}</p>
              <p className="text-[11px] text-zinc-500">{meetLocation.address}</p>
            </div>
          </div>
        </section>

        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Ảnh đã chia sẻ
          </p>
          <div className="grid grid-cols-3 gap-2">
            {sharedImages.map((imageUrl, index) => (
              <button
                key={index}
                type="button"
                className="aspect-square overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 transition hover:opacity-85"
              >
                <img src={imageUrl} alt="Ảnh chia sẻ trong cuộc trò chuyện" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </section>

        <section>
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
            Lưu ý giao dịch
          </p>
          <div className="space-y-2 text-[11px] text-zinc-400">
            {notes.map((note, index) => (
              <p key={index} className="flex items-start gap-2">
                <span className="mt-0.5 size-2 rounded-full bg-zinc-500" />
                {note}
              </p>
            ))}
          </div>
        </section>
      </div>

      {/* Confirmation Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-xl">
            <h3 className="mb-2 text-lg font-semibold text-zinc-100">
              {isFollowing ? "Hủy theo dõi" : "Theo dõi"} {username}?
            </h3>
            <p className="mb-5 text-sm text-zinc-400">
              {isFollowing
                ? `Bạn có chắc muốn hủy theo dõi ${username}? Bạn sẽ không nhận được thông báo từ họ nữa.`
                : `Bạn có chắc muốn theo dõi ${username}? Bạn sẽ nhận được thông báo khi họ đăng tin mới.`}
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
    </aside>
  )
}
