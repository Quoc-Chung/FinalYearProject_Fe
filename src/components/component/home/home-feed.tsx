import { PostCard } from "@/components/component/post/post-card"
import type { Post } from "@/components/component/post/types"

export function HomeFeed({ posts }: { posts: Post[] }) {
  return (
    <section className="w-full max-w-[720px] space-y-4">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  )
}
