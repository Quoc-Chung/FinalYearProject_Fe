import { useState, useEffect, useCallback } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { FollowSidebar } from "@/components/client/follow/follow-sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PostCard } from "@/components/client/post/post-card"
import type { Post as PostCardType } from "@/components/client/post/types"
import { Skeleton } from "@/components/ui/skeleton"
import { Users } from "lucide-react"
import { FollowInfoPanel, type FollowedUser } from "@/components/client/follow/follow-info-panel"
import { getFollowing, followUser, unfollowUser, type FollowResponse } from "@/api/follow/followAPI"
import postAPI, { type Post as ApiPost } from "@/api/post/postAPI"
import conversationAPI from "@/api/conversation/conversationAPI"
import { store } from "@/store/store"
import { useNavigate } from "react-router-dom"

function UserCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
      <Skeleton className="size-14 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      <Skeleton className="h-3 w-16 bg-zinc-200 dark:bg-zinc-700" />
      <Skeleton className="h-2 w-10 bg-zinc-200 dark:bg-zinc-700" />
    </div>
  )
}

function PostCardSkeleton() {
  return (
    <div className="w-full rounded-2xl border border-zinc-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <div className="flex-1">
          <Skeleton className="mb-1 h-4 w-24 bg-zinc-200 dark:bg-zinc-700" />
          <Skeleton className="h-3 w-16 bg-zinc-200 dark:bg-zinc-700" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>
      <Skeleton className="mb-3 h-6 w-3/4 bg-zinc-200 dark:bg-zinc-700" />
      <Skeleton className="mb-3 h-[360px] w-full rounded-xl bg-zinc-200 dark:bg-zinc-700" />
      <div className="mb-3 flex items-center gap-2">
        <Skeleton className="h-8 w-32 bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-5 w-20 bg-zinc-200 dark:bg-zinc-700" />
      </div>
      <Skeleton className="mb-2 h-4 w-full bg-zinc-200 dark:bg-zinc-700" />
      <Skeleton className="mb-4 h-4 w-2/3 bg-zinc-200 dark:bg-zinc-700" />
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-6 w-16 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-6 w-20 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-6 w-14 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-9 w-28 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-9 w-20 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-9 w-32 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-9 w-28 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>
    </div>
  )
}

export function FollowPage() {
  const navigate = useNavigate()
  const [selectedUser, setSelectedUser] = useState<FollowedUser | null>(null)
  const [followingUsers, setFollowingUsers] = useState<FollowedUser[]>([])
  const [followingIds, setFollowingIds] = useState<Set<number>>(new Set())
  const [isFollowing, setIsFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isPostsLoading, setIsPostsLoading] = useState(false)
  const [showMobilePanel, setShowMobilePanel] = useState(false)
  const [userPosts, setUserPosts] = useState<PostCardType[]>([])

  // Fetch following users
  useEffect(() => {
    const fetchFollowing = async () => {
      setIsLoading(true)
      try {
        const response = await getFollowing(1, 50)
        const users: FollowedUser[] = response.data.map((item: FollowResponse) => ({
          followId: item.followId,
          userId: item.user.userId,
          username: item.user.fullName || `user_${item.user.userId}`,
          fullName: item.user.fullName,
          avatar: item.user.avatarUrl || undefined,
          trustScore: item.user.trustScore,
          stats: {
            posts: item.user.postCount || 0,
            followers: item.user.followerCount || 0,
            following: item.user.followingCount || 0,
            sold: item.user.trustScore || 0
          }
        }))
        setFollowingUsers(users)
        setFollowingIds(new Set(users.map(u => u.userId)))

        // Auto-select first user if exists and no user is selected
        if (users.length > 0 && !selectedUser) {
          handleUserClick(users[0])
        }
      } catch (err) {
        console.error("[FollowPage] fetchFollowing error:", err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchFollowing()
  }, [])

  useEffect(() => {
    const handler = () => setShowMobilePanel(true)
    window.addEventListener("open-follow-user-panel", handler)
    return () => window.removeEventListener("open-follow-user-panel", handler)
  }, [])

  const handleUserClick = async (user: FollowedUser) => {
    setIsPostsLoading(true)
    setSelectedUser(user)
    setIsFollowing(followingIds.has(user.userId))
    setShowMobilePanel(false)
    setUserPosts([])

    try {
      const response = await postAPI.getPostsByUser(user.userId, { page: 1, size: 20 })
      const unwrapped = Array.isArray(response.data) ? response.data : []
      setUserPosts(unwrapped.map(convertToPost))
    } catch (err) {
      console.error("[FollowPage] fetch user posts error:", err)
      setUserPosts([])
    } finally {
      setIsPostsLoading(false)
    }
  }

  const handleFollowToggle = useCallback(async () => {
    const state = store.getState()
    if (!state.auth.isAuthenticated) {
      navigate("/login")
      return
    }

    if (!selectedUser) return

    const userId = selectedUser.userId
    const isCurrentlyFollowing = followingIds.has(userId)

    // Optimistic update
    setFollowLoading(true)
    setFollowingIds(prev => {
      const next = new Set(prev)
      if (isCurrentlyFollowing) {
        next.delete(userId)
      } else {
        next.add(userId)
      }
      return next
    })
    setIsFollowing(!isCurrentlyFollowing)

    try {
      if (isCurrentlyFollowing) {
        await unfollowUser(userId)
      } else {
        await followUser(userId)
      }
    } catch (err) {
      // Revert on error
      setFollowingIds(prev => {
        const next = new Set(prev)
        if (isCurrentlyFollowing) {
          next.add(userId)
        } else {
          next.delete(userId)
        }
        return next
      })
      setIsFollowing(isCurrentlyFollowing)
      console.error("[FollowPage] Follow toggle error:", err)
    } finally {
      setFollowLoading(false)
    }
  }, [selectedUser, followingIds, navigate])

  const handleShowAllPosts = () => {
    setIsPostsLoading(true)
    setSelectedUser(null)
    setShowMobilePanel(false)
    setUserPosts([])
    setTimeout(() => {
      setIsPostsLoading(false)
    }, 600)
  }

  // Handle message click - navigate to messages page with selected user
  const handleMessageClick = async (userId: number) => {
    const state = store.getState()
    if (!state.auth.isAuthenticated) {
      navigate("/login")
      return
    }

    try {
      // Check if conversation exists
      const checkRes = await conversationAPI.checkExists(userId)

      let conversationId: number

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
        const createRes = await conversationAPI.create(userId)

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

      navigate(`/messages`, {
        state: {
          selectedConversation: String(conversationId),
          selectedUserId: userId,
        }
      })
    } catch (err) {
      console.error("[FollowPage] handleMessageClick error:", err)
    }
  }

  // Convert API post to PostCardType for PostCard
  const convertToPost = (apiPost: ApiPost): PostCardType => {
    return {
      id: apiPost.postId,
      community: apiPost.author?.fullName || "",
      author: apiPost.author?.fullName || "",
      time: apiPost.createdAt ? new Date(apiPost.createdAt).toLocaleDateString("vi-VN") : "",
      title: apiPost.title,
      price: apiPost.price.toLocaleString("vi-VN"),
      oldPrice: apiPost.originalPrice?.toLocaleString("vi-VN"),
      location: apiPost.address?.fullAddress || "",
      likes: 0,
      likesCount: 0,
      comments: apiPost.commentCount || 0,
      shares: 0,
      tags: apiPost.tags || [],
      conditionBadges: apiPost.conditionGrade ? [apiPost.conditionGrade] : [],
      description: apiPost.description,
      avatarSrc: apiPost.author?.avatarUrl || undefined,
      avatarFallback: (apiPost.author?.fullName || "U").slice(0, 2).toUpperCase(),
      images: apiPost.images?.map((img: { publicUrl: string; thumbnailUrl?: string | null; sortOrder: number; mediaType?: string }) => ({
        publicUrl: img.publicUrl,
        thumbnailUrl: img.thumbnailUrl,
        sortOrder: img.sortOrder,
        mediaType: img.mediaType
      })),
      apiStatus: apiPost.status,
      currentUserReaction: apiPost.currentUserReaction || undefined,
      commentCount: apiPost.commentCount
    }
  }

  const displayPosts = selectedUser ? userPosts : []

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      {/* Left Sidebar */}
      <LeftSidebar />

      {/* Main Content */}
      <div className="min-w-0 flex-1 space-y-4">
        {/* User Horizontal Selection List */}
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-3 flex items-center gap-2">
            <Users className="size-5 text-zinc-500 dark:text-zinc-400" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
              Người bạn đang theo dõi
            </h2>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {isLoading ? "..." : followingUsers.length}
            </span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {isLoading ? (
              <>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <UserCardSkeleton key={i} />
                ))}
              </>
            ) : followingUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 w-full">
                <Users className="size-10 text-zinc-400 mb-2" />
                <p className="text-sm text-zinc-500">Bạn chưa theo dõi ai</p>
              </div>
            ) : (
              followingUsers.map((user) => (
                <button
                  key={user.userId}
                  type="button"
                  onClick={() => handleUserClick(user)}
                  className={`group flex flex-col items-center gap-2 shrink-0 rounded-xl border p-3 transition-all duration-200 ${
                    selectedUser?.userId === user.userId
                      ? "border-blue-500/50 bg-blue-500/10 shadow-lg shadow-blue-500/10"
                      : "border-zinc-200 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                  }`}
                >
                  <div className="relative">
                    <Avatar className={`size-14 border-2 transition-colors ${
                      selectedUser?.userId === user.userId
                        ? "border-blue-500"
                        : "border-zinc-300 group-hover:border-zinc-400 dark:border-zinc-700 dark:group-hover:border-zinc-600"
                    }`}>
                      {user.avatar ? (
                        <AvatarImage src={user.avatar} alt={user.username} />
                      ) : null}
                      <AvatarFallback className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                        {user.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="text-center">
                    <p className={`truncate max-w-[80px] text-xs font-medium transition-colors ${
                      selectedUser?.userId === user.userId
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-zinc-700 group-hover:text-zinc-900 dark:text-zinc-200 dark:group-hover:text-zinc-100"
                    }`}>
                      {user.username}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-500">
                      {user.stats.posts} bài
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Posts Section */}
        <div className="min-h-0">
          {isPostsLoading || isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <PostCardSkeleton key={i} />
              ))}
            </div>
          ) : selectedUser ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-4 flex items-center gap-3">
                <Avatar className="size-10 border border-zinc-200 dark:border-zinc-700">
                  {selectedUser.avatar ? (
                    <AvatarImage src={selectedUser.avatar} alt={selectedUser.username} />
                  ) : null}
                  <AvatarFallback className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                    {selectedUser.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Bài đăng của {selectedUser.fullName || selectedUser.username}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-500">
                    {displayPosts.length} bài đăng
                  </p>
                </div>
               
              </div>

              <div className="space-y-4">
                {displayPosts.length > 0 ? (
                  displayPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800/50">
                      <Users className="size-7 text-zinc-400" />
                    </div>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Chưa có bài đăng nào
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                      {selectedUser.username} chưa đăng tin nào gần đây
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-4 flex items-center gap-3">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
                  Bài đăng từ người bạn theo dõi
                </h2>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {followingUsers.length}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800/50">
                  <Users className="size-7 text-zinc-400" />
                </div>
                <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Chọn một người dùng để xem bài đăng
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                  Click vào avatar phía trên để xem bài đăng của họ
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar */}
      <FollowSidebar
        selectedUser={selectedUser}
        isFollowing={isFollowing}
        followLoading={followLoading}
        onFollowToggle={handleFollowToggle}
        followingUsers={followingUsers}
        onMessageClick={handleMessageClick}
      />

      {/* Mobile User Info Panel */}
      <div className="lg:hidden">
        {selectedUser && showMobilePanel && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center">
            <div className="w-full max-w-md rounded-t-2xl border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 sm:rounded-2xl sm:border">
              <div className="flex items-center justify-between border-b border-zinc-200 p-4 dark:border-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Thông tin {selectedUser.username}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowMobilePanel(false)}
                  className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-4">
                <FollowInfoPanel
                  selectedUser={selectedUser}
                  isFollowing={isFollowing}
                  isLoading={followLoading}
                  onFollowToggle={handleFollowToggle}
                  onUserClick={handleUserClick}
                  onMessageClick={handleMessageClick}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
