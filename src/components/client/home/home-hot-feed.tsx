import { useEffect, useState } from "react";
import { Flame, TrendingUp } from "lucide-react";
import { PostCard } from "@/components/client/post/post-card";
import type { Post as ApiPost, AuthorInfo } from "@/api/post/postAPI";
import type { Post as CardPost } from "@/components/client/post/types";
import postAPI from "@/api/post/postAPI";

type HomeHotFeedProps = {
  posts?: CardPost[];
  onPostsLoaded?: (posts: CardPost[], loading: boolean) => void;
};

function formatPrice(price: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

function mapApiPostToCardPost(apiPost: ApiPost): CardPost & { authorInfo: AuthorInfo } {
  return {
    id: apiPost.postId,
    community: apiPost.author.fullName,
    author: apiPost.author.fullName,
    authorInfo: apiPost.author,
    time: apiPost.approvedAt
      ? new Date(apiPost.approvedAt).toLocaleDateString("vi-VN")
      : "Vừa xong",
    title: apiPost.title,
    price: formatPrice(apiPost.price),
    oldPrice: formatPrice(apiPost.originalPrice),
    location: apiPost.address.city,
    likes: 0,
    comments: apiPost.commentCount ?? 0,
    commentCount: apiPost.commentCount,
    shares: 0,
    tags: apiPost.tags || [],
    conditionBadges: [apiPost.conditionGrade],
    description: apiPost.description,
    avatarSrc: apiPost.author.avatarUrl || undefined,
    avatarFallback: apiPost.author.fullName.slice(0, 2).toUpperCase(),
    listingStatus:
      apiPost.status === "APPROVED" ? "active" : apiPost.status === "SOLD" ? "sold" : "hidden",
    images: apiPost.images || [],
    apiStatus: apiPost.status,
  };
}

const getHotScore = (post: CardPost) =>
  post.likes * 2 + post.comments * 3 + post.shares * 4;

function HotFeedSkeleton() {
  return (
    <section className="w-full max-w-[820px] space-y-4">
      {/* Header skeleton */}
      <div className="relative overflow-hidden rounded-[28px] border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-2xl">
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
        </div>

        <div className="relative z-10 space-y-5">
          <div className="h-7 w-40 animate-pulse rounded-full border border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800" />

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <div className="h-9 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-80 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-64 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-800">
              <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="mt-2 flex items-center gap-2">
                <div className="h-5 w-5 animate-pulse rounded bg-zinc-300 dark:bg-zinc-700" />
                <div className="h-8 w-16 animate-pulse rounded bg-zinc-300 dark:bg-zinc-700" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="h-9 w-36 animate-pulse rounded-xl border border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800" />
            <div className="h-9 w-44 animate-pulse rounded-xl border border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800" />
            <div className="h-9 w-32 animate-pulse rounded-xl border border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800" />
          </div>
        </div>
      </div>

      {/* Post skeletons */}
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-2xl border border-zinc-200 bg-white/40 p-2 shadow-[0_18px_30px_-24px_rgba(0,0,0,0.15)] dark:border-zinc-800 dark:bg-zinc-950/40 dark:shadow-[0_18px_30px_-24px_rgba(0,0,0,0.9)]"
        >
          <div className="mb-2 flex items-center gap-2 px-2">
            <div className="size-6 animate-pulse rounded-full bg-rose-500/20" />
            <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>

          {/* PostCard skeleton */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            {/* Author row */}
            <div className="mb-3 flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-2 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <div className="h-5 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>

            {/* Image/Video */}
            <div className="mt-3 flex gap-2 overflow-hidden">
              <div className="h-48 w-48 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-48 w-48 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            </div>

            {/* Price */}
            <div className="mt-3 flex items-center gap-3">
              <div className="h-6 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>

            {/* Actions */}
            <div className="mt-3 flex items-center gap-4">
              <div className="h-6 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-6 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-6 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

export function HomeHotFeed({ posts: propPosts, onPostsLoaded }: HomeHotFeedProps) {
  const [hotPosts, setHotPosts] = useState<CardPost[]>([]);
  const [loading, setLoading] = useState(true);
  const topScore = hotPosts[0] ? getHotScore(hotPosts[0]) : 0;

  useEffect(() => {
    const fetchHotPosts = async () => {
      try {
        setLoading(true);
        const data = await postAPI.getHotPosts();
        const mappedPosts = data.map(mapApiPostToCardPost);
        setHotPosts(mappedPosts);
        onPostsLoaded?.(mappedPosts, false);
      } catch (error) {
        console.error("Failed to fetch hot posts:", error);
        if (propPosts) {
          setHotPosts(propPosts);
          onPostsLoaded?.(propPosts, false);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchHotPosts();
  }, []);

  const displayPosts = hotPosts.length > 0
    ? [...hotPosts].sort((a, b) => getHotScore(b) - getHotScore(a))
    : propPosts
      ? [...propPosts].sort((a, b) => getHotScore(b) - getHotScore(a))
      : [];

  if (loading) {
    return <HotFeedSkeleton />;
  }

  return (
    <section className="w-full max-w-[820px] space-y-4">
      <div className="relative overflow-hidden rounded-[28px] border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-2xl">
        {/* subtle pattern */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
        </div>

        <div className="relative z-10">
          {/* top badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-zinc-600 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            <Flame className="size-3.5 text-zinc-500 dark:text-zinc-400" />
            Trending Leaderboard
          </div>

          {/* content */}
          <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
                HOT POSTS
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Những bài đăng có lượng tương tác nổi bật nhất hôm nay,
                được sắp xếp dựa trên lượt thích, bình luận và chia sẻ.
              </p>
            </div>

            {/* score box */}
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-700 dark:bg-zinc-800">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-500">
                Peak Score
              </p>

              <div className="mt-2 flex items-center gap-2">
                <TrendingUp className="size-4 text-zinc-500 dark:text-zinc-300" />

                <span className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  {topScore}
                </span>
              </div>
            </div>
          </div>

          {/* tags */}
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-xl border border-zinc-200 bg-zinc-100 px-4 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Cập nhật realtime
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-100 px-4 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Ưu tiên tương tác mạnh
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-100 px-4 py-2 text-sm text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Xu hướng hôm nay
            </div>
          </div>
        </div>
      </div>

      {displayPosts.map((post, index) => (
        <div
          key={post.id}
          className="rounded-2xl border border-zinc-200 bg-white/40 p-2 shadow-[0_18px_30px_-24px_rgba(0,0,0,0.15)] dark:border-zinc-800 dark:bg-zinc-950/40 dark:shadow-[0_18px_30px_-24px_rgba(0,0,0,0.9)]"
        >
          <PostCard post={post} />
        </div>
      ))}
    </section>
  );
}
