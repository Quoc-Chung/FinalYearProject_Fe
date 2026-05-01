import { useMemo } from "react"
import {
  Award,
  BadgeCheck,
  CalendarRange,
  Crown,
  Gem,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
} from "lucide-react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import {
  ReputationOverviewCard,
  BadgesListCard,
  PointHistoryCard,
  TipsCard,
} from "@/components/client/reputation"

type BadgeItem = {
  id: number
  name: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  unlocked: boolean
  progressText?: string
  unlockedAt?: string
}

const trustScore = 820
const currentLevel = "Top Seller"
const nextLevel = "Pro Seller"
const nextLevelTarget = 1000
const progressPercent = Math.min(100, Math.round((trustScore / nextLevelTarget) * 100))

const pointHistory = [
  { id: 1, reason: "Hoàn tất giao dịch an toàn", points: +25, date: "20/04/2026" },
  { id: 2, reason: "Khách hàng đánh giá 5 sao", points: +12, date: "19/04/2026" },
  { id: 3, reason: "Duy trì phản hồi nhanh < 1h", points: +8, date: "18/04/2026" },
  { id: 4, reason: "Bài đăng bị báo cáo sai mô tả", points: -10, date: "16/04/2026" },
  { id: 5, reason: "Xác minh tài khoản thành công", points: +30, date: "12/04/2026" },
]

const badges: BadgeItem[] = [
  {
    id: 1,
    name: "Tài khoản xác minh",
    description: "Xác thực email + số điện thoại + thông tin hồ sơ đầy đủ.",
    icon: ShieldCheck,
    unlocked: true,
    unlockedAt: "12/04/2026",
  },
  {
    id: 2,
    name: "Top Seller",
    description: "Hoàn thành 100+ giao dịch với đánh giá tích cực.",
    icon: Crown,
    unlocked: true,
    unlockedAt: "03/03/2026",
  },
  {
    id: 3,
    name: "Phản hồi siêu tốc",
    description: "Duy trì thời gian phản hồi trung bình dưới 1 giờ trong 30 ngày.",
    icon: TrendingUp,
    unlocked: true,
    unlockedAt: "01/04/2026",
  },
  {
    id: 4,
    name: "Giao dịch 500+",
    description: "Đạt mốc 500 giao dịch thành công.",
    icon: Gem,
    unlocked: false,
    progressText: "356/500 giao dịch",
  },
  {
    id: 5,
    name: "Uy tín kim cương",
    description: "Đạt 1000 điểm uy tín và duy trì tỷ lệ hoàn thành trên 98%.",
    icon: Award,
    unlocked: false,
    progressText: "820/1000 điểm uy tín",
  },
  {
    id: 6,
    name: "Người bán chuẩn mực",
    description: "Không có vi phạm chính sách trong 90 ngày liên tiếp.",
    icon: Target,
    unlocked: false,
    progressText: "67/90 ngày",
  },
]

export function ReputationBadgesPage() {
  const discoverItemsFlat = useMemo(
    () => discoverItems.map((item) => ({ ...item, active: false })),
    [],
  )
  const mineItemsFlat = useMemo(() => mineItems.map((item) => ({ ...item, active: false })), [])

  const unlockedCount = badges.filter((badge) => badge.unlocked).length

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsFlat}
        categoryItems={categoryItems}
        mineItems={mineItemsFlat}
        helpItems={helpItems}
      />

      <section className="min-w-0 flex-1 space-y-4">
        <ReputationOverviewCard
          trustScore={trustScore}
          currentLevel={currentLevel}
          nextLevel={nextLevel}
          nextLevelTarget={nextLevelTarget}
          progressPercent={progressPercent}
          unlockedCount={unlockedCount}
          totalBadges={badges.length}
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
          <BadgesListCard badges={badges} />

          <aside className="space-y-4">
            <PointHistoryCard history={pointHistory} />
            <TipsCard />
          </aside>
        </div>
      </section>
    </main>
  )
}
