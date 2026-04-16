import { Image as ImageIcon, MessageCircle, Share2, Smartphone, Vote } from "lucide-react"
import type { MouseEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import type { Post } from "@/components/component/post/types"

export function PostCard({ post }: { post: Post }) {
  const navigate = useNavigate()

  const handleNavigateToDetail = () => {
    navigate(`/post/${post.id}`)
  }

  const stopBubbling = (event: MouseEvent) => {
    event.stopPropagation()
  }

  return (
    <article
      className="w-full cursor-pointer rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.8)] transition-colors hover:border-zinc-700"
      onClick={handleNavigateToDetail}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          handleNavigateToDetail()
        }
      }}
    >
      <header className="mb-3 flex items-center gap-3">
        <Avatar className="size-8 border border-zinc-700/80">
          {post.avatarSrc ? (
            <AvatarImage src={post.avatarSrc} alt={post.author} />
          ) : null}
          <AvatarFallback>{post.avatarFallback}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-zinc-100">{post.community}</p>
          <p className="text-xs text-zinc-400">Hà Nội • {post.time}</p>
        </div>
        <Button
          variant="outline"
          className="ml-auto rounded-full border-zinc-700 bg-zinc-950 px-4 text-xs text-zinc-100 hover:bg-zinc-800"
          onClick={stopBubbling}
        >
          Đang bán
        </Button>
      </header>

      <h2 className="mb-3 text-[22px] leading-[1.35] font-semibold text-zinc-50">
        {post.title}
      </h2>

      <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        <div className="flex items-center justify-center bg-zinc-900">
          <div className="rounded-xl bg-zinc-800 p-4">
            <Smartphone className="size-7 text-indigo-300" />
          </div>
        </div>
        <div className="grid grid-rows-2 gap-2 p-2">
          <div className="flex items-center justify-center rounded-lg bg-zinc-900">
            <ImageIcon className="size-5 text-emerald-300" />
          </div>
          <div className="flex items-center justify-center rounded-lg bg-zinc-900">
            <Vote className="size-5 text-amber-300" />
          </div>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-2xl font-semibold text-emerald-400">{post.price}</span>
        <span className="text-sm text-zinc-500 line-through">{post.oldPrice}</span>
        {post.conditionBadges.map((badge) => (
          <span
            key={badge}
            className="rounded-full bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-300"
          >
            {badge}
          </span>
        ))}
      </div>

      <p className="mb-2 text-sm leading-relaxed text-zinc-200">{post.description}</p>
      <p className="mb-4 text-xs text-zinc-400">Địa điểm: {post.location}</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200"
          >
            {tag}
          </span>
        ))}
      </div>

      <footer className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
          onClick={stopBubbling}
        >
          <Vote className="mr-1 size-4" />
          {post.likes}
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
          onClick={stopBubbling}
        >
          <MessageCircle className="mr-1 size-4" />
          {post.comments} bình luận
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
          onClick={stopBubbling}
        >
          <Share2 className="mr-1 size-4" />
          Chia sẻ
        </Button>
      </footer>
    </article>
  )
}
