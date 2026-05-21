import { useMemo, useState } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import { posts, sellerProfile } from "@/components/client/post/mock-data"
import type { Post } from "@/components/client/post/types"
import {
  SavedPostsHeader,
  SavedPostsFilter,
  SavedPostsList,
} from "@/components/client/saved-posts"
import { CollectionSidebar } from "../components/client/saved-posts/collection-sidebar"

type SortMode = "newest_saved" | "most_liked" | "price_low" | "price_high"
type SavedCollection = "all" | "want_to_buy" | "compare_later"

type SavedPostRecord = {
  postId: number
  savedAtLabel: string
  savedDaysAgo: number
  collection: SavedCollection
}

const savedRecords: SavedPostRecord[] = [
  { postId: 1, savedAtLabel: "Lưu 1 giờ trước", savedDaysAgo: 0, collection: "want_to_buy" },
  { postId: 2, savedAtLabel: "Lưu hôm qua", savedDaysAgo: 1, collection: "compare_later" },
  { postId: 5, savedAtLabel: "Lưu 3 ngày trước", savedDaysAgo: 3, collection: "want_to_buy" },
  { postId: 6, savedAtLabel: "Lưu 6 ngày trước", savedDaysAgo: 6, collection: "compare_later" },
]

export function SavedPostsPage() {
  const [keyword, setKeyword] = useState("")
  const [collection, setCollection] = useState<SavedCollection>("all")
  const [onlyRecent, setOnlyRecent] = useState(false)
  const [sortMode, setSortMode] = useState<SortMode>("newest_saved")

  const discoverItemsFlat = useMemo(
    () => discoverItems.map((item) => ({ ...item, active: false })),
    [],
  )

  const mineItemsActive = useMemo(
    () =>
      mineItems.map((item) => ({
        ...item,
        active: item.label === "Bài đã lưu",
      })),
    [],
  )

  const savedPosts = useMemo(() => {
    const byId = new Map<number, Post>(posts.map((post) => [post.id, post]))
    return savedRecords
      .map((record) => {
        const post = byId.get(record.postId)
        if (!post) return null
        return {
          ...record,
          post,
        }
      })
      .filter((item): item is SavedPostRecord & { post: Post } => item !== null)
  }, [])

  const filteredPosts = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase()

    const matched = savedPosts.filter((item) => {
      const matchesKeyword =
        normalizedKeyword.length === 0 ||
        item.post.title.toLowerCase().includes(normalizedKeyword) ||
        item.post.tags.some((tag) => tag.toLowerCase().includes(normalizedKeyword))
      const matchesCollection = collection === "all" || item.collection === collection
      const matchesRecent = !onlyRecent || item.savedDaysAgo <= 3
      return matchesKeyword && matchesCollection && matchesRecent
    })

    const sorted = [...matched]
    sorted.sort((a, b) => {
      if (sortMode === "newest_saved") return a.savedDaysAgo - b.savedDaysAgo
      if (sortMode === "most_liked") return b.post.likes - a.post.likes
      if (sortMode === "price_low") return parsePriceToNumber(a.post.price) - parsePriceToNumber(b.post.price)
      return parsePriceToNumber(b.post.price) - parsePriceToNumber(a.post.price)
    })
    return sorted
  }, [savedPosts, keyword, collection, onlyRecent, sortMode])

  const summary = useMemo(() => {
    const total = savedPosts.length
    const wantToBuy = savedPosts.filter((item) => item.collection === "want_to_buy").length
    const compareLater = savedPosts.filter((item) => item.collection === "compare_later").length
    const newSaved = savedPosts.filter((item) => item.savedDaysAgo <= 1).length
    return { total, wantToBuy, compareLater, newSaved }
  }, [savedPosts])

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />

      <div className="flex min-w-0 flex-1 gap-4">
        <section className="min-w-0 flex-1 space-y-4">
          <SavedPostsHeader summary={summary} />

          <SavedPostsFilter
            keyword={keyword}
            onKeywordChange={setKeyword}
            collection={collection}
            onCollectionChange={setCollection}
            onlyRecent={onlyRecent}
            onOnlyRecentChange={setOnlyRecent}
            sortMode={sortMode}
            onSortModeChange={setSortMode}
          />

          <SavedPostsList posts={filteredPosts} />
        </section>

        <CollectionSidebar />
      </div>
    </main>
  )
}

function parsePriceToNumber(priceText: string) {
  const digits = priceText.replace(/[^\d]/g, "")
  return Number.parseInt(digits || "0", 10)
}
