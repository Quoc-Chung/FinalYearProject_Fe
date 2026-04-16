import { ChevronDown, MessageCircle, Search, Share2, Vote } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { PostComment } from "@/components/component/post/types"

type PostCommentsProps = {
  comments: PostComment[]
}

function countAllComments(items: PostComment[]): number {
  return items.reduce(
    (total, item) => total + 1 + countAllComments(item.replies ?? []),
    0
  )
}

function CommentTreeItem({
  comment,
  depth = 0,
}: {
  comment: PostComment
  depth?: number
}) {
  const hasReplies = (comment.replies?.length ?? 0) > 0

  return (
    <div className={depth > 0 ? "relative mt-3 ml-6" : "relative"}>
      {depth > 0 ? (
        <span className="pointer-events-none absolute top-0 left-0 h-5 w-6 rounded-bl-md border-zinc-700/90 border-b border-l" />
      ) : null}

      <article className="rounded-xl py-1 pr-2 transition-colors hover:bg-zinc-900/40">
        <div className="flex gap-3">
          <div className="relative w-8 shrink-0">
            {hasReplies ? (
              <span className="pointer-events-none absolute top-8 bottom-0 left-1/2 w-px -translate-x-1/2 bg-zinc-700/90" />
            ) : null}

            {hasReplies ? (
              <button
                type="button"
                aria-label="Collapse thread"
                className="absolute top-3 left-1/2 z-20 grid size-4 -translate-x-1/2 place-items-center rounded-full border border-zinc-500 bg-zinc-950 text-[11px] leading-none text-zinc-200"
              >
                −
              </button>
            ) : null}

            <Avatar className="relative z-10 mt-1 size-8 border border-zinc-700/70">
              {comment.avatarSrc ? (
                <AvatarImage src={comment.avatarSrc} alt={comment.author} />
              ) : null}
              <AvatarFallback>{comment.avatarFallback}</AvatarFallback>
            </Avatar>
          </div>

          <div className="min-w-0 flex-1 pb-2">
            <header className="mb-1.5 flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-zinc-100">{comment.author}</p>
              {comment.role ? (
                <span
                  className={[
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    comment.role === "MOD"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-sky-500/20 text-sky-300",
                  ].join(" ")}
                >
                  {comment.role}
                </span>
              ) : null}
              <span className="text-[11px] text-zinc-500">• {comment.time}</span>
            </header>

            <p className="mb-2.5 text-sm leading-relaxed text-zinc-200">
              {comment.content}
            </p>

            <footer className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
              <button className="inline-flex items-center gap-1 hover:text-zinc-200" type="button">
                <Vote className="size-4" />
                {comment.votes}
              </button>
              <button className="inline-flex items-center gap-1 hover:text-zinc-200" type="button">
                <MessageCircle className="size-4" />
                Reply
              </button>
              <button className="inline-flex items-center gap-1 hover:text-zinc-200" type="button">
                <Share2 className="size-4" />
                Share
              </button>
              {hasReplies ? (
                <span className="rounded-full bg-zinc-800/90 px-2 py-0.5 text-[11px] text-zinc-300">
                  {comment.replies?.length} phản hồi
                </span>
              ) : null}
            </footer>
          </div>
        </div>
      </article>

      {hasReplies ? (
        <div className="space-y-0.5">
          {comment.replies?.map((reply) => (
            <CommentTreeItem key={reply.id} comment={reply} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function PostComments({ comments }: PostCommentsProps) {
  const totalComments = countAllComments(comments)

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
        >
          <Vote className="mr-1 size-4" />
          81
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
        >
          <MessageCircle className="mr-1 size-4" />
          {totalComments}
        </Button>
        <Button
          variant="outline"
          className="h-10 rounded-full border-zinc-700 bg-zinc-950 px-4 text-zinc-200 hover:bg-zinc-800"
        >
          <Share2 className="mr-1 size-4" />
          Share
        </Button>
      </div>

      <Input
        placeholder="Join the conversation"
        className="mb-4 h-12 rounded-full border-zinc-700 bg-zinc-950 px-5 text-base text-zinc-200 placeholder:text-zinc-500"
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button className="inline-flex items-center gap-1.5 text-sm text-zinc-300" type="button">
          Sort by:
          <span className="font-medium text-zinc-100">Best</span>
          <ChevronDown className="size-4 text-zinc-400" />
        </button>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
          <Input
            placeholder="Search comments"
            className="h-11 w-[220px] rounded-full border-zinc-700 bg-zinc-950 pl-9 text-sm text-zinc-200 placeholder:text-zinc-500"
          />
        </div>
      </div>

      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentTreeItem key={comment.id} comment={comment} />
        ))}
      </div>
    </section>
  )
}
