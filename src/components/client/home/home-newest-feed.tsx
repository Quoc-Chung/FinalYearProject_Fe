import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Clock3, Sparkles } from "lucide-react";
import { PostCard } from "@/components/client/post/post-card";
import postAPI, { type Post as ApiPost, type AuthorInfo } from "@/api/post/postAPI";
import type { Post as CardPost } from "@/components/client/post/types";
import { Skeleton } from "@/components/ui/skeleton";
import type { RootState } from "@/store/store";
import { formatTime } from "@/utils/timeFormat";

type HomeNewestFeedProps = {
  posts: CardPost[];
  onPostsLoaded?: (posts: CardPost[], loading: boolean) => void;
};

const parseHoursAgo = (timeText: string) => {
  const match = timeText.match(/\d+/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return Number(match[0]);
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
    time: formatTime(apiPost.approvedAt),
    title: apiPost.title,
    price: formatPrice(apiPost.price),
    oldPrice: formatPrice(apiPost.originalPrice),
    location: apiPost.address.fullAddress,
    city: apiPost.address.city,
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
      apiPost.status === "APPROVED"
        ? "active"
        : apiPost.status === "SOLD"
          ? "sold"
          : "hidden",
    apiStatus: apiPost.status,
    images: apiPost.images || [],
  };
}

function PostCardSkeleton() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-28 bg-zinc-200 dark:bg-zinc-700" />
          <Skeleton className="h-3 w-20 bg-zinc-200 dark:bg-zinc-700" />
        </div>
        <Skeleton className="ml-auto h-8 w-20 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>

      {/* Title */}
      <Skeleton className="mb-3 h-7 w-3/4 bg-zinc-200 dark:bg-zinc-700" />

      {/* Media grid */}
      <div className="mb-4 grid h-[360px] grid-cols-[1.9fr_1fr] gap-2 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
        <Skeleton className="h-full rounded-none rounded-l-xl bg-zinc-200 dark:bg-zinc-700" />
        <div className="grid grid-rows-2 gap-2 p-2">
          <Skeleton className="h-full rounded-lg bg-zinc-200 dark:bg-zinc-700" />
          <Skeleton className="h-full rounded-lg bg-zinc-200 dark:bg-zinc-700" />
        </div>
      </div>

      {/* Price */}
      <div className="mb-3 flex items-center gap-2">
        <Skeleton className="h-7 w-28 bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-4 w-20 bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-6 w-16 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>

      {/* Description */}
      <div className="mb-2 space-y-1.5">
        <Skeleton className="h-3.5 w-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-3.5 w-5/6 bg-zinc-200 dark:bg-zinc-700" />
      </div>

      {/* Location */}
      <Skeleton className="mb-4 h-3 w-36 bg-zinc-200 dark:bg-zinc-700" />

      {/* Tags */}
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-7 w-16 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-7 w-20 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-7 w-14 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Skeleton className="h-10 w-20 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-10 w-28 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-10 w-20 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <Skeleton className="h-10 w-32 rounded-full bg-zinc-200 dark:bg-zinc-700" />
      </div>
    </div>
  );
}

function NewestCardSkeleton() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-2 shadow-[0_18px_30px_-24px_rgba(0,0,0,0.15)] dark:border-zinc-800 dark:bg-zinc-950/40 dark:shadow-[0_18px_30px_-24px_rgba(0,0,0,0.9)]">
      <div className="mb-2 flex items-center justify-between px-2">
        <Skeleton className="h-5 w-24 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-3 w-12 bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <PostCardSkeleton />
    </div>
  );
}

export function HomeNewestFeed({ posts: _propPosts, onPostsLoaded }: HomeNewestFeedProps) {
  const [posts, setPosts] = useState<CardPost[]>([]);
  const [loading, setLoading] = useState(true);
  const keyword = useSelector((state: RootState) => state.search.keyword);

  useEffect(() => {
    const fetchLatestPosts = async () => {
      try {
        setLoading(true);
        const response = await postAPI.getLatestPosts(keyword || undefined);
        const postsArray = Array.isArray(response.data) ? response.data : [];
        const mapped = postsArray.map(mapApiPostToCardPost);
        setPosts(mapped);
        onPostsLoaded?.(mapped, false);
      } catch (error) {
        console.error("Failed to fetch latest posts:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestPosts();
  }, [keyword]);

  const newestPosts = [...posts].sort(
    (a, b) => parseHoursAgo(a.time) - parseHoursAgo(b.time),
  );

  return (
    <section className="w-full max-w-[820px] space-y-4">
      <div className="relative overflow-hidden rounded-[28px] border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-2xl">
        {/* subtle grid */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.03]">
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
        </div>

        <div className="relative z-10">
          {/* badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            <Clock3 className="size-3.5 text-zinc-500 dark:text-zinc-400" />
            Latest Timeline
          </div>

          {/* content */}
          <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
                BÀI ĐĂNG MỚI NHẤT
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Các bài đăng mới nhất được cập nhật liên tục theo thời gian
                thực, giúp bạn nhanh chóng tiếp cận deal mới vừa được đăng tải.
              </p>
            </div>

            {/* right info */}
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-800">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-500">
                Feed Status
              </p>

              <div className="mt-2 flex items-center gap-2">
                <Sparkles className="size-4 text-zinc-600 dark:text-zinc-300" />

                <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Realtime Update
                </span>
              </div>
            </div>
          </div>

          {/* tags */}
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Bài mới nhất
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Cập nhật liên tục
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              Ưu tiên thời gian gần nhất
            </div>
          </div>
        </div>
      </div>

      {loading
        ? Array.from({ length: 3 }).map((_, i) => (
            <NewestCardSkeleton key={i} />
          ))
        : newestPosts.map((post, index) => (
            <div
              key={post.id}
              className="rounded-2xl border border-zinc-200 bg-white p-2 shadow-[0_18px_30px_-24px_rgba(0,0,0,0.15)] dark:border-zinc-800 dark:bg-zinc-950/40 dark:shadow-[0_18px_30px_-24px_rgba(0,0,0,0.9)]"
            >
              <div className="mb-2 flex items-center justify-between px-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2 py-0.5 dark:bg-zinc-800">
                  <Clock3 className="size-3.5 text-sky-500 dark:text-sky-300" />
                  {post.time}
                </span>
                <span>Mới #{index + 1}</span>
              </div>
              <PostCard post={post} />
            </div>
          ))}
    </section>
  );
}
