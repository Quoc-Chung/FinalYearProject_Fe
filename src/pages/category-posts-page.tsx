import { Navigate, useParams } from "react-router-dom"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import { posts } from "@/components/client/post/mock-data"
import { CategoryPostsContent } from "@/components/client/category-posts"

const categoryConfig = [
  { slug: "dien-thoai", label: "Điện thoại", keywords: ["iphone", "samsung", "xiaomi", "điện thoại"] },
  { slug: "laptop-pc", label: "Laptop / PC", keywords: ["laptop", "macbook", "pc"] },
  { slug: "may-anh", label: "Máy ảnh", keywords: ["fujifilm", "camera", "máy ảnh"] },
  { slug: "am-thanh", label: "Âm thanh", keywords: ["sony", "tai nghe", "airpods", "âm thanh"] },
  { slug: "dong-ho-thong-minh", label: "Đồng hồ thông minh", keywords: ["watch", "đồng hồ"] },
  { slug: "man-hinh-tv", label: "Màn hình / TV", keywords: ["màn hình", "tv", "monitor"] },
  { slug: "gaming-console", label: "Gaming / Console", keywords: ["ps5", "console", "gaming"] },
  { slug: "linh-kien", label: "Linh kiện", keywords: ["linh kiện", "ram", "ssd", "mainboard"] },
] as const

export function CategoryPostsPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>()
  const currentCategory = categoryConfig.find((item) => item.slug === categorySlug)

  if (!currentCategory) {
    return <Navigate to="/" replace />
  }

  const discoverItemsFlat = discoverItems.map((item) => ({ ...item, active: false }))
  const categoryItemsActive = categoryItems.map((item) => ({
    ...item,
    active: item.label === currentCategory.label,
  }))
  const mineItemsFlat = mineItems.map((item) => ({ ...item, active: false }))

  const filteredPosts = posts.filter((post) => {
    const target = `${post.title} ${post.description} ${post.tags.join(" ")}`.toLowerCase()
    return currentCategory.keywords.some((keyword) => target.includes(keyword))
  })

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsFlat}
        categoryItems={categoryItemsActive}
        mineItems={mineItemsFlat}
        helpItems={helpItems}
      />

      <section className="min-w-0 flex-1 space-y-4">
        <CategoryPostsContent
          categoryLabel={currentCategory.label}
          posts={filteredPosts}
        />
      </section>
    </main>
  )
}
