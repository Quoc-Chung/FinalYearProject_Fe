import { useMemo } from "react"
import { useLocation } from "react-router-dom"
import { HomeFilterFeed } from "@/components/client/home/home-filter-feed"
import { HomeFilterSidebar } from "@/components/client/home/home-filter-sidebar"
import { HomeFeed } from "@/components/client/home/home-feed"
import { HomeHotFeed } from "@/components/client/home/home-hot-feed"
import { HomeHotSidebar } from "@/components/client/home/home-hot-sidebar"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { HomeNewestFeed } from "@/components/client/home/home-newest-feed"
import { HomeNewestSidebar } from "@/components/client/home/home-newest-sidebar"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import { posts } from "@/components/client/post/mock-data"
import { RightFooter } from "@/components/layout/right-sidebar-client"

type DiscoverView = "home" | "hot" | "newest" | "search"

function discoverViewFromLocation(
  pathname: string,
  state: unknown,
): DiscoverView {
  if (pathname === "/filter") return "search"
  if (pathname === "/hot") return "hot"
  if (pathname === "/newest") return "newest"
  if (pathname === "/") {
    const fromState = (state as { discoverView?: DiscoverView } | null)?.discoverView
    if (fromState && ["home", "hot", "newest", "search"].includes(fromState)) {
      return fromState
    }
  }
  return "home"
}

export function HomePage() {
  const location = useLocation()
  const discoverView = useMemo(
    () => discoverViewFromLocation(location.pathname, location.state),
    [location.pathname, location.state],
  )

  const discoverItemsForView = discoverItems.map((item) => ({
    ...item,
    active:
      (item.label === "Trang chủ" && discoverView === "home") ||
      (item.label === "Bài đăng hot" && discoverView === "hot") ||
      (item.label === "Mới nhất" && discoverView === "newest") ||
      (item.label === "Tìm kiếm" && discoverView === "search"),
  }))

  const renderCenterContent = () => {
    if (discoverView === "search") return <HomeFilterFeed posts={posts} />
    if (discoverView === "hot") return <HomeHotFeed posts={posts} />
    if (discoverView === "newest") return <HomeNewestFeed posts={posts} />
    return <HomeFeed posts={posts} />
  }

  const renderRightContent = () => {
    if (discoverView === "search") return <HomeFilterSidebar />
    if (discoverView === "hot") return <HomeHotSidebar posts={posts} />
    if (discoverView === "newest") return <HomeNewestSidebar posts={posts} />
    return <RightFooter />
  }

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsForView}
        categoryItems={categoryItems}
        mineItems={mineItems}
        helpItems={helpItems}
      />
      {renderCenterContent()}
      {renderRightContent()}
    </main>
  )
}
