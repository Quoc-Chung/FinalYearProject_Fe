import { useState } from "react";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";
import { FollowInfoPanel, type FollowedUser } from "@/components/client/follow/follow-info-panel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PostCard } from "@/components/client/post/post-card";
import type { Post } from "@/components/client/post/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Users } from "lucide-react";

// Mock Data - Following Users
const mockFollowingUsers: FollowedUser[] = [
  {
    userId: 1,
    username: "minhhoang.dev",
    avatar: "https://i.pravatar.cc/150?img=68",
    fullName: "Nguyễn Minh Hoàng",
    bio: "Yêu công nghệ, đam mê MacBook",
    location: "Hà Nội",
    trustScore: 4.8,
    isOnline: true,
    stats: { posts: 24, followers: 156, following: 89, sold: 34 },
    recentPost: {
      title: "MacBook Pro M1 2020 16GB 512GB",
      price: "20.900.000 đ",
      image: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=640&q=80"
    }
  },
  {
    userId: 2,
    username: "tran_thuy_linhh",
    avatar: "https://i.pravatar.cc/150?img=47",
    fullName: "Trần Thùy Linh",
    bio: "Chuyên iPhone chính hãng",
    location: "TP.HCM",
    trustScore: 4.9,
    isOnline: true,
    stats: { posts: 56, followers: 423, following: 112, sold: 89 },
    recentPost: {
      title: "iPhone 15 Pro Max 256GB",
      price: "26.500.000 đ",
      image: "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=640&q=80"
    }
  },
  {
    userId: 3,
    username: "lequan_tech",
    avatar: "https://i.pravatar.cc/150?img=12",
    fullName: "Lê Minh Quân",
    bio: "Gaming gear enthusiast",
    location: "Đà Nẵng",
    trustScore: 4.6,
    isOnline: false,
    stats: { posts: 18, followers: 98, following: 67, sold: 23 },
    recentPost: {
      title: "Razer DeathAdder V3 Pro",
      price: "2.400.000 đ",
      image: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=640&q=80"
    }
  },
  {
    userId: 4,
    username: "phamthao_tech",
    avatar: "https://i.pravatar.cc/150?img=32",
    fullName: "Phạm Thảo Nguyên",
    bio: "Camera & Photography gear",
    location: "Hồ Chí Minh",
    trustScore: 4.7,
    isOnline: true,
    stats: { posts: 42, followers: 234, following: 145, sold: 56 },
    recentPost: {
      title: "Sony A7 III Body",
      price: "32.000.000 đ",
      image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=640&q=80"
    }
  },
  {
    userId: 5,
    username: "nguyenhoangvu",
    avatar: "https://i.pravatar.cc/150?img=15",
    fullName: "Nguyễn Hoàng Vũ",
    bio: "Smartwatch collector",
    location: "Hà Nội",
    trustScore: 4.5,
    isOnline: false,
    stats: { posts: 31, followers: 167, following: 203, sold: 45 },
    recentPost: {
      title: "Apple Watch Ultra 2",
      price: "18.500.000 đ",
      image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=640&q=80"
    }
  },
  {
    userId: 6,
    username: "doantin_tech",
    avatar: "https://i.pravatar.cc/150?img=53",
    fullName: "Đỗ Anh Tú",
    bio: "PC Build & Components",
    location: "Bình Dương",
    trustScore: 4.8,
    isOnline: true,
    stats: { posts: 67, followers: 312, following: 89, sold: 78 },
    recentPost: {
      title: "RTX 4080 Super Gaming X",
      price: "42.000.000 đ",
      image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=640&q=80"
    }
  }
];

// Mock Posts Data
const mockPosts: Post[] = [
  {
    id: 101,
    title: "MacBook Pro M1 2020 16GB 512GB Like New 99%",
    description: "Máy like new 99%, không trầy xước, full phụ kiên chính hãng. Pin sức khỏe 95%.",
    price: "20.900.000 đ",
    oldPrice: "25.000.000 đ",
    location: "Cầu Giấy, Hà Nội",
    time: "2 giờ trước",
    community: "Nguyễn Minh Hoàng",
    author: "Nguyễn Minh Hoàng",
    avatarSrc: "https://i.pravatar.cc/150?img=68",
    avatarFallback: "MH",
    comments: 23,
    shares: 12,
    apiStatus: "active",
    images: [
      {
        publicUrl: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 1,
        mediaType: "IMAGE"
      },
      {
        publicUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 2,
        mediaType: "IMAGE"
      }
    ],
    tags: ["MacBook", "Apple", "Laptop", "M1"],
    conditionBadges: ["Like New"],
    likes: 156,
    commentCount: 23,
    listingStatus: "active"
  },
  {
    id: 102,
    title: "iPhone 15 Pro Max 256GB Natural Titanium",
    description: "Máy zin 100%, không sửa chữa, bảo hành 6 tháng. Đầy đủ phụ kiện.",
    price: "26.500.000 đ",
    oldPrice: "32.000.000 đ",
    location: "Quận 1, TP.HCM",
    time: "4 giờ trước",
    community: "Trần Thùy Linh",
    author: "Trần Thùy Linh",
    avatarSrc: "https://i.pravatar.cc/150?img=47",
    avatarFallback: "TL",
    comments: 45,
    shares: 18,
    apiStatus: "active",
    images: [
      {
        publicUrl: "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 1,
        mediaType: "IMAGE"
      }
    ],
    tags: ["iPhone", "Apple", "15 Pro Max"],
    conditionBadges: ["Zin 100%"],
    likes: 234,
    commentCount: 45,
    listingStatus: "active"
  },
  {
    id: 103,
    title: "Razer DeathAdder V3 Pro White Gaming Mouse",
    description: "Chuột gaming cao cấp, pin trâu, kết nối wireless 2.4GHz. Mới 95%.",
    price: "2.400.000 đ",
    oldPrice: "3.500.000 đ",
    location: "Hải Châu, Đà Nẵng",
    time: "6 giờ trước",
    community: "Lê Minh Quân",
    author: "Lê Minh Quân",
    avatarSrc: "https://i.pravatar.cc/150?img=12",
    avatarFallback: "LQ",
    comments: 12,
    shares: 5,
    apiStatus: "active",
    images: [
      {
        publicUrl: "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 1,
        mediaType: "IMAGE"
      }
    ],
    tags: ["Razer", "Gaming Mouse", "Wireless"],
    conditionBadges: ["Mới 95%"],
    likes: 89,
    commentCount: 12,
    listingStatus: "active"
  },
  {
    id: 104,
    title: "Sony A7 III Body Fullbox Chính Hãng",
    description: "Máy ảnh Sony A7 III body, fullbox, chính hãng Sony Việt Nam. Mới 98%.",
    price: "32.000.000 đ",
    oldPrice: "38.000.000 đ",
    location: "Quận 3, TP.HCM",
    time: "1 ngày trước",
    community: "Phạm Thảo Nguyên",
    author: "Phạm Thảo Nguyên",
    avatarSrc: "https://i.pravatar.cc/150?img=32",
    avatarFallback: "PT",
    comments: 67,
    shares: 34,
    apiStatus: "active",
    images: [
      {
        publicUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 1,
        mediaType: "IMAGE"
      },
      {
        publicUrl: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 2,
        mediaType: "IMAGE"
      }
    ],
    tags: ["Sony", "A7 III", "Camera", "Mirrorless"],
    conditionBadges: ["Mới 98%"],
    likes: 312,
    commentCount: 67,
    listingStatus: "active"
  },
  {
    id: 105,
    title: "Apple Watch Ultra 2 49mm Titanium Natural",
    description: "Đồng hồ Apple Watch Ultra 2, mới chưa active. Full phụ kiện.",
    price: "18.500.000 đ",
    oldPrice: "22.000.000 đ",
    location: "Ba Đình, Hà Nội",
    time: "1 ngày trước",
    community: "Nguyễn Hoàng Vũ",
    author: "Nguyễn Hoàng Vũ",
    avatarSrc: "https://i.pravatar.cc/150?img=15",
    avatarFallback: "NV",
    comments: 34,
    shares: 15,
    apiStatus: "active",
    images: [
      {
        publicUrl: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 1,
        mediaType: "IMAGE"
      }
    ],
    tags: ["Apple Watch", "Ultra 2", "Smartwatch"],
    conditionBadges: ["Mới 100%"],
    likes: 198,
    commentCount: 34,
    listingStatus: "active"
  },
  {
    id: 106,
    title: "NVIDIA RTX 4080 Super Gaming X Trio 16GB",
    description: "Card đồ họa RTX 4080 Super, bảo hành còn 2 năm. Máy còn mới 95%.",
    price: "42.000.000 đ",
    oldPrice: "48.000.000 đ",
    location: "Thu Dau Mot, Bình Dương",
    time: "2 ngày trước",
    community: "Đỗ Anh Tú",
    author: "Đỗ Anh Tú",
    avatarSrc: "https://i.pravatar.cc/150?img=53",
    avatarFallback: "DA",
    comments: 56,
    shares: 28,
    apiStatus: "active",
    images: [
      {
        publicUrl: "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=640&q=80",
        thumbnailUrl: null,
        sortOrder: 1,
        mediaType: "IMAGE"
      }
    ],
    tags: ["RTX 4080 Super", "NVIDIA", "GPU", "Gaming"],
    conditionBadges: ["Mới 95%"],
    likes: 267,
    commentCount: 56,
    listingStatus: "active"
  }
];

// Skeleton Components
function UserInfoSkeleton() {
  return (
    <div className="flex flex-col">
      {/* Header Profile Skeleton */}
      <div className="border-b border-zinc-800 bg-linear-to-b from-zinc-900 to-zinc-950 px-5 py-6 text-center">
        <Skeleton className="mx-auto mb-3 size-20 rounded-full" />
        <Skeleton className="mx-auto mb-2 h-5 w-32" />
        <Skeleton className="mx-auto h-4 w-20" />
        <Skeleton className="mx-auto mt-3 h-7 w-36 rounded-full" />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Skeleton className="h-9 rounded-lg" />
          <Skeleton className="h-9 rounded-lg" />
        </div>
      </div>

      {/* Stats Skeleton */}
      <div className="space-y-4 px-4 py-4">
        <Skeleton className="h-4 w-20" />
        <div className="grid grid-cols-2 gap-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    </div>
  );
}

function UserCardSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-zinc-800 p-3">
      <Skeleton className="size-14 rounded-full" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-2 w-10" />
    </div>
  );
}

function PostCardSkeleton() {
  return (
    <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <div className="flex-1">
          <Skeleton className="mb-1 h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>

      {/* Title */}
      <Skeleton className="mb-3 h-6 w-3/4" />

      {/* Media */}
      <Skeleton className="mb-3 h-[360px] w-full rounded-xl" />

      {/* Price */}
      <div className="mb-3 flex items-center gap-2">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-5 w-20" />
      </div>

      {/* Description */}
      <Skeleton className="mb-2 h-4 w-full" />
      <Skeleton className="mb-4 h-4 w-2/3" />

      {/* Tags */}
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-14 rounded-full" />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-full" />
        <Skeleton className="h-9 w-28 rounded-full" />
        <Skeleton className="h-9 w-20 rounded-full" />
        <Skeleton className="h-9 w-32 rounded-full" />
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
    </div>
  );
}

export function FollowPage() {
  const [selectedUser, setSelectedUser] = useState<FollowedUser | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostsLoading, setIsPostsLoading] = useState(false);

  // Simulate initial loading
  useState(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  });

  const handleUserClick = (user: FollowedUser) => {
    setIsPostsLoading(true);
    setSelectedUser(user);
    // Simulate loading posts for selected user
    setTimeout(() => {
      setIsPostsLoading(false);
    }, 800);
  };

  const handleFollowToggle = () => {
    setFollowLoading(true);
    setTimeout(() => {
      setIsFollowing(!isFollowing);
      setFollowLoading(false);
    }, 500);
  };

  const handleShowAllPosts = () => {
    setIsPostsLoading(true);
    setSelectedUser(null);
    setTimeout(() => {
      setIsPostsLoading(false);
    }, 600);
  };

  const filteredPosts = selectedUser
    ? mockPosts.filter(post => post.community === selectedUser.fullName)
    : mockPosts;

  return (
    <main className="mx-auto flex w-full max-w-[1600px] gap-4 px-4 py-4">
      <LeftSidebar height="max-h-[calc(100vh-6rem)]" />

      {/* Main Content Area */}
      <section className="flex flex-1 gap-4">
        {/* Left Panel - User Info */}
        <div className="hidden w-80 shrink-0 xl:block">
          <div className="sticky top-4 h-fit overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
            {isLoading ? (
              <UserInfoSkeleton />
            ) : (
              <FollowInfoPanel
                selectedUser={selectedUser}
                isFollowing={isFollowing}
                isLoading={followLoading}
                onFollowToggle={handleFollowToggle}
                onUserClick={handleUserClick}
              />
            )}
          </div>
        </div>

        {/* Middle Section - User List + Posts */}
        <div className="flex flex-1 flex-col gap-4 min-w-0">
          {/* User Horizontal List */}
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Users className="size-5 text-zinc-400" />
              <h2 className="text-sm font-semibold text-zinc-200">
                Người bạn đang theo dõi
              </h2>
              <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                {isLoading ? "..." : mockFollowingUsers.length}
              </span>
            </div>
            
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {isLoading ? (
                <>
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <UserCardSkeleton key={i} />
                  ))}
                </>
              ) : (
                mockFollowingUsers.map((user) => (
                  <button
                    key={user.userId}
                    type="button"
                    onClick={() => handleUserClick(user)}
                    className={`group flex flex-col items-center gap-2 shrink-0 rounded-xl border p-3 transition-all duration-200 ${
                      selectedUser?.userId === user.userId
                        ? "border-blue-500/50 bg-blue-500/10 shadow-lg shadow-blue-500/10"
                        : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900"
                    }`}
                  >
                    <div className="relative">
                      <Avatar className={`size-14 border-2 transition-colors ${
                        selectedUser?.userId === user.userId
                          ? "border-blue-500"
                          : "border-zinc-700 group-hover:border-zinc-600"
                      }`}>
                        {user.avatar ? (
                          <AvatarImage src={user.avatar} alt={user.username} />
                        ) : null}
                        <AvatarFallback className="bg-zinc-800 text-zinc-200">
                          {user.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {user.isOnline && (
                        <span className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full border-2 border-zinc-900 bg-emerald-500" />
                      )}
                    </div>
                    <div className="text-center">
                      <p className={`truncate max-w-[80px] text-xs font-medium transition-colors ${
                        selectedUser?.userId === user.userId
                          ? "text-blue-400"
                          : "text-zinc-200 group-hover:text-zinc-100"
                      }`}>
                        {user.username}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {user.stats.posts} bài
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Posts Section */}
          <div className="flex-1 min-h-0">
            {isPostsLoading || isLoading ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="mb-4 flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="mb-1 h-5 w-40" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-9 w-24 rounded-lg" />
                </div>

                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <PostCardSkeleton key={i} />
                  ))}
                </div>
              </div>
            ) : selectedUser ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="mb-4 flex items-center gap-3">
                  <Avatar className="size-10 border border-zinc-700">
                    {selectedUser.avatar ? (
                      <AvatarImage src={selectedUser.avatar} alt={selectedUser.username} />
                    ) : null}
                    <AvatarFallback className="bg-zinc-800 text-zinc-200">
                      {selectedUser.username.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">
                      Bài đăng của {selectedUser.fullName || selectedUser.username}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {filteredPosts.length} bài đăng
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleShowAllPosts}
                    className="ml-auto rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-zinc-800"
                  >
                    Xem tất cả
                  </button>
                </div>

                <div className="space-y-4">
                  {filteredPosts.length > 0 ? (
                    filteredPosts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-zinc-800/50">
                        <Users className="size-7 text-zinc-500" />
                      </div>
                      <p className="text-sm font-medium text-zinc-300">
                        Chưa có bài đăng nào
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {selectedUser.username} chưa đăng tin nào gần đây
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="mb-4 flex items-center gap-3">
                  <h2 className="text-sm font-semibold text-zinc-200">
                    Bài đăng từ người bạn theo dõi
                  </h2>
                  <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-400">
                    {mockPosts.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {mockPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile User Info Panel */}
        <div className="xl:hidden">
          {selectedUser && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center">
              <div className="w-full max-w-md rounded-t-2xl border-t border-zinc-800 bg-zinc-950 sm:rounded-2xl sm:border">
                <div className="flex items-center justify-between border-b border-zinc-800 p-4">
                  <h3 className="text-sm font-semibold text-zinc-100">
                    Thông tin {selectedUser.username}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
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
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
