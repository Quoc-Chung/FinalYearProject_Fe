import { ArrowLeft, Image as ImageIcon, Play, Smartphone } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { PostComments } from "@/components/client/post/post-comments"
import type { Post, PostComment } from "@/components/client/post/types"

type PostDetailContentProps = {
  post: Post
  comments: PostComment[]
  focusCommentInput?: boolean
}

export function PostDetailContent({
  post,
  comments,
  focusCommentInput = false,
}: PostDetailContentProps) {
  const navigate = useNavigate()

  return (
    <section className="w-full max-w-[820px] space-y-4 pb-4">
      <Button
        variant="ghost"
        className="rounded-full text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
        onClick={() => navigate("/")}
      >
        <ArrowLeft className="size-4" />
        Quay lại Home
      </Button>

      <article className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
        <header className="mb-3 flex items-center gap-3">
          <Avatar className="size-8 border border-zinc-700/80">
            {post.avatarSrc ? <AvatarImage src={post.avatarSrc} alt={post.author} /> : null}
            <AvatarFallback>{post.avatarFallback}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-100">{post.community}</p>
            <p className="text-xs text-zinc-400">Hà Nội • {post.time}</p>
          </div>
          <Button
            variant="outline"
            className="ml-auto rounded-full border-zinc-700 bg-zinc-950 px-4 text-xs text-zinc-100 hover:bg-zinc-800"
          >
            Đang bán
          </Button>
        </header>

        <h1 className="mb-3 text-[24px] leading-[1.35] font-semibold text-zinc-50">
          {post.title}
        </h1>

        <div className="mb-4 grid h-[420px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
          {post.images && post.images.length > 0 ? (
            <>
              <div className="relative h-full overflow-hidden rounded-xl">
                {post.images[0].mediaType === "VIDEO" ? (
                  <video
                    src={post.images[0].publicUrl}
                    controls
                    className="h-full w-full object-cover"
                    poster={post.images[0].thumbnailUrl || undefined}
                  />
                ) : (
                  <img
                    src={post.images[0].thumbnailUrl || post.images[0].publicUrl}
                    alt={post.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="grid grid-rows-2 gap-2 p-2">
                {post.images.slice(1, 3).map((img, idx) => (
                  <div key={idx} className="relative h-full overflow-hidden rounded-lg">
                    {img.mediaType === "VIDEO" ? (
                      <>
                        <video
                          src={img.publicUrl}
                          className="h-full w-full object-cover"
                          poster={img.thumbnailUrl || undefined}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <Play className="size-8 text-white" />
                        </div>
                      </>
                    ) : (
                      <img
                        src={img.thumbnailUrl || img.publicUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                ))}
                {post.images.length <= 1 && (
                  <div className="flex items-center justify-center rounded-lg bg-zinc-900">
                    <ImageIcon className="size-6 text-emerald-300" />
                  </div>
                )}
                {post.images.length <= 2 && (
                  <div className="flex items-center justify-center rounded-lg bg-zinc-900">
                    <Smartphone className="size-6 text-amber-300" />
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center bg-zinc-900">
                <div className="rounded-xl bg-zinc-800 p-4">
                  <Smartphone className="size-8 text-indigo-300" />
                </div>
              </div>
              <div className="grid grid-rows-2 gap-2 p-2">
                <div className="flex items-center justify-center rounded-lg bg-zinc-900">
                  <ImageIcon className="size-6 text-emerald-300" />
                </div>
                <div className="flex items-center justify-center rounded-lg bg-zinc-900">
                  <Smartphone className="size-6 text-amber-300" />
                </div>
              </div>
            </>
          )}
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

        <div className="mb-2 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-200"
            >
              {tag}
            </span>
          ))}
        </div>
      </article>

      <PostComments comments={comments} focusCommentInput={focusCommentInput} />
    </section>
  )
}
