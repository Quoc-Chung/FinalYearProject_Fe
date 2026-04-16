import { TrendingUp } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

// Mock data
const friendRecommendations = [
  { id: 1, name: "TechShop", username: "+2.8 triệu lượt tin", avatar: "TC" },
  { id: 2, name: "mobilehoangđạo", username: "+2.6 triệu lượt tin", avatar: "MH" },
  { id: 3, name: "đạc_audio", username: "+1 triệu lượt tin", avatar: "DA" },
]

const todayActivity = [
  { label: "Lượt xem", value: "128", subValue: "246 lượt tin" },
  { label: "Lượt like", value: "34", subValue: "" },
  { label: "Người online", value: "1.2k", subValue: "" },
  { label: "Lượt xem", value: "8.4k", subValue: "" },
]

const recentTransactions = [
  {
    id: 1,
    name: "iPhone 14 Pro Max",
    price: "25M",
    count: "2 yêu thích",
    avatar: "IP",
  },
  {
    id: 2,
    name: "MacBook Air M2",
    price: "18.5M",
    count: "10 yêu thích",
    avatar: "MB",
  },
  {
    id: 3,
    name: "AirPods Pro 2",
    price: "3.5M",
    count: "32 yêu thích",
    avatar: "AP",
  },
  {
    id: 4,
    name: "Samsung S23 Ultra",
    price: "15M",
    count: "1 yêu thích",
    avatar: "SS",
  },
]

const popularSearches = ["iPhone 15", "MacBook M3", "AirPods", "PS5", "iPad Air", "Apple Watch", "Dell XPS"]

const priceChanges = [
  { id: 1, name: "iPhone 15 Pro Max 256GB", price: "25M", tag: "Giảm giá" },
  { id: 2, name: "MacBook Pro M4 16GB", price: "35M", tag: "Giảm giá" },
  { id: 3, name: "PS5 Standard Edition", price: "12.5M", tag: "Mới" },
]

export function RightFooter() {
  return (
    <aside className="hidden flex-1 xl:flex xl:flex-col xl:gap-6 xl:pb-6">
      <div className="max-w-[320px] space-y-6">
        {/* Friend Recommendations */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
          <h3 className="mb-4 font-semibold text-zinc-100">NGƯỜI BẠN ĐỀ YNĐ TÌN</h3>
          <div className="space-y-3">
            {friendRecommendations.map((friend) => (
              <div key={friend.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.name}`} />
                    <AvatarFallback className="bg-zinc-800">{friend.avatar}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <p className="text-xs font-medium text-zinc-100">{friend.name}</p>
                    <p className="text-xs text-zinc-400">{friend.username}</p>
                  </div>
                </div>
                <Button size="sm" className="bg-zinc-700 text-xs text-zinc-100 hover:bg-zinc-600">
                  Theo dõi
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Activity */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
          <h3 className="mb-4 font-semibold text-zinc-100">HOẠT ĐỘNG HÔM NAY</h3>
          <div className="grid grid-cols-2 gap-3">
            {todayActivity.map((activity, idx) => (
              <div key={idx} className="rounded bg-zinc-800 p-3">
                <p className="text-xs text-zinc-400">{activity.label}</p>
                <p className="text-lg font-bold text-zinc-100">{activity.value}</p>
                {activity.subValue && <p className="text-xs text-zinc-500">{activity.subValue}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
          <h3 className="mb-4 font-semibold text-zinc-100">GIAO DỊCH GẦN ĐÂY</h3>
          <div className="space-y-2">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between rounded bg-zinc-800 p-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-amber-500 to-orange-600 text-xs font-semibold text-white">
                    {transaction.avatar}
                  </div>
                  <div className="flex flex-col">
                    <p className="text-xs font-medium text-zinc-100">{transaction.name}</p>
                    <p className="text-xs text-zinc-400">{transaction.count}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-amber-300">{transaction.price}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Searches */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
          <h3 className="mb-4 font-semibold text-zinc-100">TÌM KIẾM PHỔ BIẾN</h3>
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

        {/* Price Changes */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-amber-300" />
            <h3 className="font-semibold text-zinc-100">BIẾN ĐỘNG GIÁ</h3>
          </div>
          <div className="space-y-2">
            {priceChanges.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded bg-zinc-800 p-2">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-zinc-100">{item.name}</p>
                  <p className="text-xs text-amber-300">{item.price}</p>
                </div>
                <span className="rounded bg-rose-600/80 px-2 py-1 text-xs font-semibold text-white">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-xs leading-6 text-indigo-300">
          <p className="pt-2 text-zinc-600">© 2026 FinalYearProject. All rights reserved.</p>
        </div>
      </div>
    </aside>
  )
}
