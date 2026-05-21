import { Heart, ImageIcon, MessageSquare, TrendingUp } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface PostImageInfo {
  imageId: number
  url: string | null
  sortOrder: number
}

interface PostUserFollowResponse {
  postId: number
  userId: number
  fullName: string | null
  avatarUrl: string | null
  address: string | null
  title: string
  countReaction: number
  countComment: number
  price: number
  images: PostImageInfo[]
}
// Mock data
const friendRecommendations = [
  { id: 1, name: "TechShop", username: "+2.8 triệu lượt tin", avatar: "TC" },
  {
    id: 2,
    name: "mobilehoangđạo",
    username: "+2.6 triệu lượt tin",
    avatar: "MH",
  },
  { id: 3, name: "đạc_audio", username: "+1 triệu lượt tin", avatar: "DA" },
];

const todayActivity = [
  { label: "Lượt xem", value: "128", subValue: "246 lượt tin" },
  { label: "Lượt like", value: "34", subValue: "" },
  { label: "Người online", value: "1.2k", subValue: "" },
  { label: "Lượt xem", value: "8.4k", subValue: "" },
];

const recentPosts: PostUserFollowResponse[] = [
  {
    postId: 1,
    userId: 101,
    fullName: "Nguyễn Văn An",
    avatarUrl: null,
    address: "Cầu Giấy, Hà Nội",
    title: "iPhone 14 Pro Max 256GB - Pin 98% - Fullbox",
    countReaction: 2,
    countComment: 1,
    price: 22500000,
    images: [{ imageId: 1, url: null, sortOrder: 0 }],
  },
  {
    postId: 2,
    userId: 102,
    fullName: "Trần Minh Khoa",
    avatarUrl: null,
    address: "Đống Đa, Hà Nội",
    title: "MacBook Air M2 8GB/256GB 2022 - Còn BH Apple đến 12/2025",
    countReaction: 10,
    countComment: 3,
    price: 18500000,
    images: [{ imageId: 2, url: null, sortOrder: 0 }],
  },
  {
    postId: 3,
    userId: 103,
    fullName: "Lê Thị Hương",
    avatarUrl: null,
    address: "Hoàn Kiếm, Hà Nội",
    title: "AirPods Pro 2nd Gen - Hộp đầy đủ - Mua 3 tháng",
    countReaction: 32,
    countComment: 7,
    price: 3200000,
    images: [{ imageId: 3, url: null, sortOrder: 0 }],
  },
  {
    postId: 4,
    userId: 104,
    fullName: "Phạm Đức Tùng",
    avatarUrl: null,
    address: "Thanh Xuân, Hà Nội",
    title: "Samsung Galaxy S23 Ultra 256GB - Xanh Phantom - Kèm ốp",
    countReaction: 1,
    countComment: 0,
    price: 14900000,
    images: [{ imageId: 4, url: null, sortOrder: 0 }],
  },
  {
    postId: 4,
    userId: 104,
    fullName: "Phạm Đức Tùng",
    avatarUrl: null,
    address: "Thanh Xuân, Hà Nội",
    title: "Samsung Galaxy S23 Ultra 256GB - Xanh Phantom - Kèm ốp",
    countReaction: 1,
    countComment: 0,
    price: 14900000,
    images: [{ imageId: 4, url: null, sortOrder: 0 }],
  },
  {
    postId: 4,
    userId: 104,
    fullName: "Phạm Đức Tùng",
    avatarUrl: null,
    address: "Thanh Xuân, Hà Nội",
    title: "Samsung Galaxy S23 Ultra 256GB - Xanh Phantom - Kèm ốp",
    countReaction: 1,
    countComment: 0,
    price: 14900000,
    images: [{ imageId: 4, url: null, sortOrder: 0 }],
  },
  {
    postId: 4,
    userId: 104,
    fullName: "Phạm Đức Tùng",
    avatarUrl: null,
    address: "Thanh Xuân, Hà Nội",
    title: "Samsung Galaxy S23 Ultra 256GB - Xanh Phantom - Kèm ốp",
    countReaction: 1,
    countComment: 0,
    price: 14900000,
    images: [{ imageId: 4, url: null, sortOrder: 0 }],
  },
   {
    postId: 4,
    userId: 104,
    fullName: "Phạm Đức Tùng",
    avatarUrl: null,
    address: "Thanh Xuân, Hà Nội",
    title: "Samsung Galaxy S23 Ultra 256GB - Xanh Phantom - Kèm ốp",
    countReaction: 1,
    countComment: 0,
    price: 14900000,
    images: [{ imageId: 4, url: null, sortOrder: 0 }],
  },
   {
    postId: 4,
    userId: 104,
    fullName: "Phạm Đức Tùng",
    avatarUrl: null,
    address: "Thanh Xuân, Hà Nội",
    title: "Samsung Galaxy S23 Ultra 256GB - Xanh Phantom - Kèm ốp",
    countReaction: 1,
    countComment: 0,
    price: 14900000,
    images: [{ imageId: 4, url: null, sortOrder: 0 }],
  }
];

const popularSearches = [
  "iPhone 15",
  "MacBook M3",
  "AirPods",
  "PS5",
  "iPad Air",
  "Apple Watch",
  "Dell XPS",
];

const priceChanges = [
  { id: 1, name: "iPhone 15 Pro Max 256GB", price: "25M", tag: "Giảm giá" },
  { id: 2, name: "MacBook Pro M4 16GB", price: "35M", tag: "Giảm giá" },
  { id: 3, name: "PS5 Standard Edition", price: "12.5M", tag: "Mới" },
];

export function RightFooter() {
  return (
    <aside className="no-scrollbar hidden flex-1 xl:sticky xl:top-4 xl:flex xl:max-h-[calc(100vh-1rem)] xl:self-start xl:flex-col xl:gap-1 xl:overflow-y-auto xl:pb-4">
      <div className="max-w-[350px] space-y-6">
        {/* Friend Recommendations */}
        <div className="rounded-2xl bg-zinc-900/60 p-4">
          <h3 className="mb-4 font-semibold text-zinc-100">
            NHỮNG NGƯỜI BẠN CÓ THỂ BIẾT
          </h3>
          <div className="space-y-3">
            {friendRecommendations.map((friend) => (
              <div
                key={friend.id}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.name}`}
                    />
                    <AvatarFallback className="bg-zinc-800">
                      {friend.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <p className="text-xs font-medium text-zinc-100">
                      {friend.name}
                    </p>
                    <p className="text-xs text-zinc-400">{friend.username}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="bg-zinc-700 text-xs text-zinc-100 hover:bg-zinc-600"
                >
                  Theo dõi
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Activity */}
        <div className="rounded-2xl bg-zinc-900/60 p-4">
          <h3 className="mb-4 font-semibold text-zinc-100">
            HOẠT ĐỘNG HÔM NAY
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {todayActivity.map((activity, idx) => (
              <div key={idx} className="rounded bg-zinc-800 p-3">
                <p className="text-xs text-zinc-400">{activity.label}</p>
                <p className="text-lg font-bold text-zinc-100">
                  {activity.value}
                </p>
                {activity.subValue && (
                  <p className="text-xs text-zinc-500">{activity.subValue}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts */}
        <div className="rounded-2xl bg-zinc-900/60 p-4 ">
          <h3 className="mb-4 font-semibold text-zinc-100">BÀI VIẾT NGƯỜI BẠN THEO DÕI</h3>
          <div className="space-y-3 max-h-[340px] overflow-y-auto no-scrollbar">
            {recentPosts.map((post) => (
              <div
                key={post.postId}
                className="flex gap-3 rounded-xl bg-zinc-800 p-3"
              >
                {/* Thumbnail */}
                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-700">
                  {post.images?.[0]?.url ? (
                    <img
                      src={post.images[0].url}
                      alt={post.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-500">
                      <ImageIcon size={20} />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    {/* Seller info */}
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-[10px] font-semibold text-white">
                        {post.avatarUrl ? (
                          <img
                            src={post.avatarUrl}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          (post.fullName?.[0]?.toUpperCase() ?? "U")
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-400 truncate">
                        {post.fullName}
                      </span>
                      {post.address && (
                        <span className="text-[11px] text-zinc-500 truncate">
                          · {post.address}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <p className="text-xs font-medium text-zinc-100 line-clamp-2 leading-snug">
                      {post.title}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <Heart size={11} />
                        {post.countReaction}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <MessageSquare size={11} />
                        {post.countComment}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-amber-300">
                      {post.price.toLocaleString("vi-VN")}₫
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Searches */}
        <div className="rounded-2xl bg-zinc-900/60 p-4">
          <h3 className="mb-4 font-semibold text-zinc-100">
            TÌM KIẾM PHỔ BIẾN
          </h3>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((search, idx) => (
              <button
                key={idx}
                className="rounded-xl border border-zinc-700 bg-zinc-800/50 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-zinc-100"
              >
                {search}
              </button>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-xs leading-6 text-indigo-300">
          <p className="pt-2 text-zinc-600">
            © 2026 FinalYearProject. All rights reserved.
          </p>
        </div>
      </div>
    </aside>
  );
}
