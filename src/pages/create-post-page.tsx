import { HomeCreatePost } from "@/components/client/home/home-create-post"
import { HomeCreateSidebar } from "@/components/client/home/home-create-sidebar"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"

export function CreatePostPage() {
  const discoverItemsForView = discoverItems.map((item) => ({
    ...item,
    active: item.label === "Trang chủ",
  }))

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsForView}
        categoryItems={categoryItems}
        mineItems={mineItems}
        helpItems={helpItems}
      />
      <HomeCreatePost />
      <HomeCreateSidebar />
    </main>
  )
}
