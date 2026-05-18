import { useMemo, useState } from "react"
import { useLocation } from "react-router-dom"
import { HomeFilterFeed } from "@/components/client/home/home-filter-feed"
import { HomeFilterSidebar } from "@/components/client/home/home-filter-sidebar"
import { HomeFeed } from "@/components/client/home/home-feed"
import { HomeHotFeed } from "@/components/client/home/home-hot-feed"
import { HomeHotSidebar } from "@/components/client/home/home-hot-sidebar"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { HomeNewestFeed } from "@/components/client/home/home-newest-feed"
import { HomeNewestSidebar } from "@/components/client/home/home-newest-sidebar"
import { HomeCreatePost } from "@/components/client/home/home-create-post"
import { HomeCreateSidebar } from "@/components/client/home/home-create-sidebar"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import { posts } from "@/components/client/post/mock-data"
import { RightFooter } from "@/components/layout/right-sidebar-client"

type DiscoverView = "home" | "hot" | "newest" | "search" | "create"

export interface FilterState {
  categoryId: number | null
  brandIds: number[]
  conditions: string[]
  minPrice: string
  maxPrice: string
  province: string
  ward: string
}

function discoverViewFromLocation(
  pathname: string,
  state: unknown,
): DiscoverView {
  if (pathname === "/filter") return "search"
  if (pathname === "/hot") return "hot"
  if (pathname === "/newest") return "newest"
  if (pathname === "/") {
    const fromState = (state as { discoverView?: DiscoverView } | null)?.discoverView
    if (fromState && ["home", "hot", "newest", "search", "create"].includes(fromState)) {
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

  const [filterState, setFilterState] = useState<FilterState>({
    categoryId: null,
    brandIds: [],
    conditions: [],
    minPrice: "",
    maxPrice: "",
    province: "",
    ward: "",
  })

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)

  const discoverItemsForView = discoverItems.map((item) => ({
    ...item,
    active:
      (item.label === "Trang chủ" && discoverView === "home") ||
      (item.label === "Bài đăng hot" && discoverView === "hot") ||
      (item.label === "Mới nhất" && discoverView === "newest") ||
      (item.label === "Tìm kiếm" && discoverView === "search"),
  }))

  const mineItemsForView = mineItems.map((item) => ({
    ...item,
    active: item.label === "Tạo bài viết" && discoverView === "create",
  }))

  const handleCategorySelect = (categoryId: number) => {
    setSelectedCategoryId(categoryId)
  }

  const renderCenterContent = () => {
    if (discoverView === "search") {
      return (
        <HomeFilterFeed
          selectedCategoryId={filterState.categoryId}
          selectedBrandIds={filterState.brandIds}
          selectedConditions={filterState.conditions}
          minPrice={filterState.minPrice}
          maxPrice={filterState.maxPrice}
          province={filterState.province}
          ward={filterState.ward}
        />
      )
    }
    if (discoverView === "hot") return <HomeHotFeed posts={posts} />
    if (discoverView === "newest") return <HomeNewestFeed posts={posts} />
    if (discoverView === "create") return <HomeCreatePost />
    return <HomeFeed selectedCategoryId={selectedCategoryId} />
  }

  const renderRightContent = () => {
    if (discoverView === "search") {
      return <HomeFilterSidebar filterState={filterState} setFilterState={setFilterState} />
    }
    if (discoverView === "hot") return <HomeHotSidebar posts={posts} />
    if (discoverView === "newest") return <HomeNewestSidebar posts={posts} />
    if (discoverView === "create") return <HomeCreateSidebar />
    return <RightFooter />
  }

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      {/* Danh sách thanh ngang bên trái sau đó là nội dung chính và thanh ngang bên phải  */}
      <LeftSidebar
      
      />
      {/* Danh sách các bài viết ở giữa màn hình */}
      {renderCenterContent()}

      {/* Danh sách các cụ content ở bên phải */}
      {renderRightContent()}
    </main>
  )
}
