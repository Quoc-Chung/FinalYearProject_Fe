import { HomeFeed } from "@/components/component/home/home-feed"
import { LeftSidebar } from "@/components/component/home/left-sidebar"
import { RightFooter } from "@/components/component/home/right-footer"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/component/home/mock-data"
import { posts } from "@/components/component/post/mock-data"

export function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItems}
        categoryItems={categoryItems}
        mineItems={mineItems}
        helpItems={helpItems}
      />
      <HomeFeed posts={posts} />
      <RightFooter />
    </main>
  )
}
