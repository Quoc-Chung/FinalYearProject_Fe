import { BarChart3, Eye, MessageCircle, Plus, Search } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useLocation } from "react-router-dom"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import { PostCard } from "@/components/client/post/post-card"
import { MOCK_MY_POST_AUTHOR, posts } from "@/components/client/post/mock-data"
import type { PostListingStatus } from "@/components/client/post/types"
import {
  MyPostsHeader,
  FilterBar,
  MyPostsSidebar,
  PostList,
} from "@/components/client/my-posts"
import { cn } from "@/lib/utils"

type ListTab = "all" | PostListingStatus
type TimeFilter = "all" | "1d" | "7d" | "30d"

function daysFromRelativeTime(timeText: string) {
  const text = timeText.toLowerCase().trim()
  if (text.includes("phút") || text.includes("giờ")) return 0
  if (text.includes("hôm qua")) return 1

  const value = Number.parseInt(text.match(/\d+/)?.[0] ?? "0", 10)
  if (text.includes("ngày")) return value
  if (text.includes("tuần")) return value * 7
  if (text.includes("tháng")) return value * 30
  return Number.POSITIVE_INFINITY
}

export function MyPostsPage() {
  const location = useLocation()
  const [tab, setTab] = useState<ListTab>("all")
  const [searchKeyword, setSearchKeyword] = useState("")
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all")

  const discoverItemsFlat = useMemo(
    () => discoverItems.map((item) => ({ ...item, active: false })),
    [],
  )

  const mineItemsActive = useMemo(
    () =>
      mineItems.map((item) => ({
        ...item,
        active: item.label === "Bài đăng của tôi",
      })),
    [],
  )

  const myPosts = useMemo(
    () => posts.filter((post) => post.author === MOCK_MY_POST_AUTHOR),
    [],
  )

  const tabFilteredPosts = useMemo(() => {
    if (tab === "all") return myPosts
    if (tab === "active") {
      return myPosts.filter((p) => !p.listingStatus || p.listingStatus === "active")
    }
    return myPosts.filter((p) => p.listingStatus === tab)
  }, [myPosts, tab])

  const filteredPosts = useMemo(() => {
    const normalizedSearch = searchKeyword.trim().toLowerCase()
    const maxDays =
      timeFilter === "all" ? Number.POSITIVE_INFINITY : timeFilter === "1d" ? 1 : timeFilter === "7d" ? 7 : 30

    return tabFilteredPosts.filter((post) => {
      const matchesTitle = normalizedSearch.length === 0 || post.title.toLowerCase().includes(normalizedSearch)
      const matchesTime = daysFromRelativeTime(post.time) <= maxDays
      return matchesTitle && matchesTime
    })
  }, [tabFilteredPosts, searchKeyword, timeFilter])

  const counts = useMemo(() => {
    const active = myPosts.filter((p) => !p.listingStatus || p.listingStatus === "active").length
    const sold = myPosts.filter((p) => p.listingStatus === "sold").length
    const hidden = myPosts.filter((p) => p.listingStatus === "hidden").length
    return { total: myPosts.length, active, sold, hidden }
  }, [myPosts])

  useEffect(() => {
    if (location.hash === "#tao-bai-dang") {
      document.getElementById("tao-bai-dang")?.scrollIntoView({ behavior: "smooth" })
    }
  }, [location.hash, location.pathname])

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsFlat}
        categoryItems={categoryItems}
        mineItems={mineItemsActive}
        helpItems={helpItems}
      />

      <div className="min-w-0 flex-1 space-y-4">
        <MyPostsHeader />

        <FilterBar
          tab={tab}
          onTabChange={setTab}
          searchKeyword={searchKeyword}
          onSearchChange={setSearchKeyword}
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          counts={counts}
        />

        <PostList posts={filteredPosts} postCount={filteredPosts.length} />
      </div>

      <aside className="hidden w-[300px] shrink-0 lg:block">
        <MyPostsSidebar counts={counts} />
      </aside>
    </main>
  )
}
