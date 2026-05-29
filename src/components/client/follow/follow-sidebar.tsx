import { Users, TrendingUp, UserCheck, Star, MapPin } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { FollowedUser } from "./follow-info-panel"

interface FollowSidebarProps {
  selectedUser: FollowedUser | null
  isFollowing: boolean
  followLoading: boolean
  onFollowToggle: () => void
  followingUsers: FollowedUser[]
  onMessageClick?: (userId: number) => void
}

export function FollowSidebar({
  selectedUser,
  isFollowing,
  followLoading,
  onFollowToggle,
  followingUsers,
  onMessageClick,
}: FollowSidebarProps) {
  const navigate = useNavigate()

  const handleAvatarClick = () => {
    if (selectedUser) {
      navigate(`/user/${selectedUser.userId}`)
    }
  }

  return (
    <aside className="hidden w-[300px] shrink-0 lg:block">
      <div className="sticky top-[76px] space-y-4">

        {/* ── Selected User Info Card ── */}
        <Card className="border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
          <CardHeader className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <CardTitle className="text-base text-zinc-900 dark:text-zinc-50">
              Thông tin người dùng
            </CardTitle>
            <CardDescription className="text-zinc-600 dark:text-zinc-400">
              {selectedUser ? `@${selectedUser.username}` : "Chọn người dùng để xem"}
            </CardDescription>
          </CardHeader>

          {selectedUser ? (
            <div className="space-y-4 p-4">
              {/* Avatar & Name */}
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-3">
                  <Avatar
                    className="size-16 cursor-pointer border-2 border-zinc-300 bg-zinc-100 text-xl font-semibold text-zinc-900 transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                    onClick={handleAvatarClick}
                  >
                    {selectedUser.avatar ? (
                      <AvatarImage src={selectedUser.avatar} alt={selectedUser.username} />
                    ) : null}
                    <AvatarFallback>{selectedUser.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  {selectedUser.isOnline && (
                    <span className="absolute bottom-1 right-1 size-4 rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-900" />
                  )}
                </div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {selectedUser.fullName || selectedUser.username}
                </p>
                {selectedUser.location && (
                  <div className="mt-1 flex items-center justify-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                    <MapPin className="size-3" />
                    {selectedUser.location}
                  </div>
                )}
                {selectedUser.trustScore && (
                  <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {selectedUser.trustScore} điểm đánh giá
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="border border-zinc-300 bg-white text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                  onClick={() => selectedUser && onMessageClick?.(selectedUser.userId)}
                >
                  <svg className="mr-1.5 size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Nhắn tin
                </Button>
                <Button
                  size="sm"
                  onClick={onFollowToggle}
                  disabled={followLoading}
                  className={`text-xs font-medium ${
                    isFollowing
                      ? "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                      : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="mr-1.5 size-3.5" />
                      Đã theo dõi
                    </>
                  ) : (
                    <>
                      <UserCheck className="mr-1.5 size-3.5 rotate-180" />
                      Theo dõi
                    </>
                  )}
                </Button>
              </div>

              {/* Mobile: View Profile Button */}
              <Button
                variant="outline"
                className="w-full border border-zinc-300 bg-white text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 lg:hidden"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("open-follow-user-panel"))
                  }
                }}
              >
                <Users className="mr-1.5 size-3.5" />
                Xem hồ sơ chi tiết
              </Button>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-center gap-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="size-3.5" />
                    {selectedUser.stats.posts}
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Bài đăng</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-center gap-1 text-lg font-bold text-blue-600 dark:text-blue-400">
                    <Users className="size-3.5" />
                    {selectedUser.stats.followers}
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Người theo dõi</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-center gap-1 text-lg font-bold text-purple-600 dark:text-purple-400">
                    <UserCheck className="size-3.5" />
                    {selectedUser.stats.following}
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Đang theo dõi</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-center gap-1 text-lg font-bold text-amber-600 dark:text-amber-400">
                    <Star className="size-3.5 fill-amber-400" />
                    {selectedUser.stats.sold > 0 ? selectedUser.stats.sold.toFixed(1) : "0.0"}
                  </div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Đánh giá</p>
                </div>
              </div>

              {/* Recent Post Preview */}
              {selectedUser.recentPost && (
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
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      {selectedUser.recentPost.title}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      {selectedUser.recentPost.price}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800/50">
                <Users className="size-6 text-zinc-500" />
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Chọn một người dùng từ danh sách bên trái để xem thông tin chi tiết
              </p>
            </div>
          )}
        </Card>

        {/* ── Following Summary Card ── */}
        <Card className="border border-zinc-200 bg-zinc-50/50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300">
          <CardHeader>
            <CardTitle className="text-sm text-zinc-900 dark:text-zinc-100">
              Bạn đang theo dõi
            </CardTitle>
            <CardDescription className="text-zinc-600 dark:text-zinc-400">
              {followingUsers.length} người dùng
            </CardDescription>
          </CardHeader>
          <div className="space-y-2 px-4 pb-4">
            {followingUsers.slice(0, 4).map((user) => (
              <div key={user.userId} className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900/60">
                <Avatar
                  className="size-7 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => navigate(`/user/${user.userId}`)}
                >
                  {user.avatar ? (
                    <AvatarImage src={user.avatar} alt={user.username} />
                  ) : null}
                  <AvatarFallback className="bg-zinc-100 text-[10px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                    {user.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-200">
                    {user.username}
                  </p>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    {user.stats.posts} bài · {user.stats.followers} theo dõi
                  </p>
                </div>
              </div>
            ))}
            {followingUsers.length > 4 && (
              <p className="pt-1 text-center text-xs text-zinc-500 dark:text-zinc-400">
                +{followingUsers.length - 4} người khác
              </p>
            )}
          </div>
        </Card>
      </div>
    </aside>
  )
}
