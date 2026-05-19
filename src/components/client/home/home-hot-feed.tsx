import { Flame, TrendingUp } from "lucide-react";
import { PostCard } from "@/components/client/post/post-card";
import type { Post } from "@/components/client/post/types";

type HomeHotFeedProps = {
  posts: Post[];
};

const getHotScore = (post: Post) =>
  post.likes * 2 + post.comments * 3 + post.shares * 4;

export function HomeHotFeed({ posts }: HomeHotFeedProps) {
  const hotPosts = [...posts].sort((a, b) => getHotScore(b) - getHotScore(a));
  const topScore = hotPosts[0] ? getHotScore(hotPosts[0]) : 0;

  // Hiển thị danh sách các bài đăng hot
  return (
    <section className="w-full max-w-[820px] space-y-4">
<div className="relative overflow-hidden rounded-[28px] border border-zinc-700 bg-zinc-900 p-6 shadow-2xl">
  {/* subtle pattern */}
  <div className="absolute inset-0 opacity-[0.03]">
    <div
      className="h-full w-full"
      style={{
        backgroundImage:
          "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    />
  </div>

  <div className="relative z-10">
    {/* top badge */}
    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-600 bg-zinc-800 px-3 py-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-zinc-300">
      <Flame className="size-3.5 text-zinc-400" />
      Trending Leaderboard
    </div>

    {/* content */}
    <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 className="text-3xl font-black tracking-tight text-white">
          HOT POSTS
        </h2>

        <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-400">
          Những bài đăng có lượng tương tác nổi bật nhất hôm nay,
          được sắp xếp dựa trên lượt thích, bình luận và chia sẻ.
        </p>
      </div>

      {/* score box */}
      <div className="rounded-2xl border border-zinc-700 bg-zinc-800 px-5 py-4">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
          Peak Score
        </p>

        <div className="mt-2 flex items-center gap-2">
          <TrendingUp className="size-4 text-zinc-300" />

          <span className="text-3xl font-extrabold tracking-tight text-white">
            {topScore}
          </span>
        </div>
      </div>
    </div>

    {/* tags */}
    <div className="mt-6 flex flex-wrap gap-3">
      <div className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-300">
        Cập nhật realtime
      </div>

      <div className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-300">
        Ưu tiên tương tác mạnh
      </div>

      <div className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-300">
        Xu hướng hôm nay
      </div>
    </div>
  </div>
</div>

      {hotPosts.map((post, index) => (
        <div
          key={post.id}
          className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-2 shadow-[0_18px_30px_-24px_rgba(0,0,0,0.9)]"
        >
          <div className="mb-2 flex items-center gap-2 px-2">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-rose-500/20 text-xs font-semibold text-rose-300">
              #{index + 1}
            </span>
            <p className="text-xs text-zinc-400">
              Hot score: {getHotScore(post)}
            </p>
          </div>
          <PostCard post={post} />
        </div>
      ))}
    </section>
  );
}
