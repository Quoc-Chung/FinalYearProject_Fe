"use client";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ImageIcon, MessageSquare, TrendingUp, Search, Activity, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    getPostsFollowing,
    getPopularSearches,
    getSuggestedSellers,
    getTodayActivity,
    type FollowingPost,
    type PopularSearch,
    type SuggestedSeller,
    type TodayActivity,
  } from "@/api/tab-home/tabHomeAPI";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";


function SkeletonBlock({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={style}
      className={`animate-pulse rounded bg-zinc-700/50 ${className}`}
    />
  );
}

function SellerSkeleton() {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <SkeletonBlock className="h-8 w-8 rounded-full" />
        <div className="space-y-1.5">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-2.5 w-16" />
        </div>
      </div>
      <SkeletonBlock className="h-7 w-16 rounded-md" />
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="rounded bg-zinc-800 p-3 space-y-2">
      <SkeletonBlock className="h-2.5 w-14" />
      <SkeletonBlock className="h-5 w-10" />
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className="flex gap-3 rounded-xl bg-zinc-800 p-3">
      <SkeletonBlock className="h-16 w-16 shrink-0 rounded-lg" />
      <div className="flex flex-1 flex-col justify-between">
        <div className="space-y-1.5">
          <SkeletonBlock className="h-2.5 w-3/4" />
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-5/6" />
        </div>
        <div className="flex justify-between mt-2">
          <SkeletonBlock className="h-2.5 w-12" />
          <SkeletonBlock className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}

function SearchSkeleton() {
  return (
    <div className="flex flex-wrap gap-2">
      {[80, 96, 64, 112, 72, 88].map((w, i) => (
        <SkeletonBlock
          key={i}
          className="h-7 rounded-xl"
          style={{ width: `${w}px` }}
        />
      ))}
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-zinc-900/60 p-4">
      <div className="flex items-center gap-2 mb-4">
        {/* <Icon size={14} className="text-amber-400" /> */}
        <h3 className="text-xs font-bold tracking-widest text-zinc-300 uppercase">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

interface TabHomeData {
  posts: FollowingPost[];
  searches: PopularSearch[];
  sellers: SuggestedSeller[];
  activity: TodayActivity | null;
}

export function RightFooter() {
  const navigate = useNavigate();
  const [data, setData] = useState<TabHomeData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    setData(null);
    try {
      const [postsRes, searchesRes, sellersRes, activityRes] =
        await Promise.all([
          getPostsFollowing(),
          getPopularSearches(),
          getSuggestedSellers(),
          getTodayActivity(),
        ]);

      setData({
        posts: postsRes.success ? postsRes.data : [],
        searches: searchesRes.success ? searchesRes.data : [],
        sellers: sellersRes.success ? sellersRes.data : [],
        activity: activityRes.success ? activityRes.data : null,
      });
    } catch (err) {
      console.error("[RightFooter] fetchAll error:", err);
      setData({ posts: [], searches: [], sellers: [], activity: null });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const activityItems = data?.activity
    ? [
        { label: "Bài đăng mới", value: data.activity.countPort },
        { label: "Người dùng mới", value: data.activity.newUser },
        { label: "Lượt thích", value: data.activity.countReaction },
        { label: "Lượt xem", value: data.activity.numberOfVisits },
      ]
    : [];

  return (
    <aside className="no-scrollbar hidden flex-1 xl:sticky xl:top-4 xl:flex xl:max-h-[calc(100vh-1rem)] xl:self-start xl:flex-col xl:gap-4 xl:overflow-y-auto xl:pb-4">
      <div className="max-w-[350px] space-y-4">

        {/* ── Suggested Sellers ── */}
        <Section title="Người bán được đề xuất" icon={Users}>
          {loading ? (
            <div className="space-y-3 max-h-[150px] overflow-y-auto no-scrollbar">
              {[1, 2, 3].map((i) => <SellerSkeleton key={i} />)}
            </div>
          ) : data?.sellers.length === 0 ? (
            <p className="text-xs text-zinc-500">Không có gợi ý nào.</p>
          ) : (
            <div className="space-y-3 max-h-[150px] overflow-y-auto no-scrollbar">
              {data?.sellers.map((seller) => (
                <div key={seller.userId} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={seller.avatarUrl} />
                      <AvatarFallback className="bg-zinc-800 text-xs">
                        {seller.fullName?.[0]?.toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <p className="text-xs font-medium text-zinc-100">
                        {seller.fullName}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {seller.countPost} bài · {seller.countFlow} theo dõi
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="bg-zinc-700 text-xs text-zinc-100 hover:bg-zinc-600"
                  >
                    Theo dõi
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* ── Today Activity ── */}
        <Section title="Hoạt động hôm nay" icon={Activity}>
          {loading ? (
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => <ActivitySkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {activityItems.map((item, idx) => (
                <div key={idx} className="rounded bg-zinc-800 p-3">
                  <p className="text-xs text-zinc-400">{item.label}</p>
                  <p className="text-lg font-bold text-zinc-100">
                    {item.value.toLocaleString("vi-VN")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* ── Following Posts ── */}
        <Section title="Bài viết người bạn theo dõi" icon={TrendingUp}>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <PostSkeleton key={i} />)}
            </div>
          ) : data?.posts.length === 0 ? (
            <p className="text-xs text-zinc-500">Chưa có bài đăng nào.</p>
          ) : (
            <div className="no-scrollbar max-h-[340px] space-y-3 overflow-y-auto">
              {data?.posts.map((post) => (
                <div
                  key={post.postId}
                  className="flex gap-3 rounded-xl bg-zinc-800 p-3 cursor-pointer hover:bg-zinc-700/80 transition-colors"
                  onClick={() => navigate(`/post/${post.postId}`)}
                >
                  {/* Thumbnail */}
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-700">
                    {post.images?.[0]?.thumbnailUrl ?? post.images?.[0]?.publicUrl ? (
                      <img
                        src={post.images[0].thumbnailUrl ?? post.images[0].publicUrl}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-zinc-500">
                        <ImageIcon size={20} />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="mb-1 flex items-center gap-1.5">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-[10px] font-semibold text-white">
                          {post.avatarUrl ? (
                            <img
                              src={post.avatarUrl}
                              className="h-full w-full object-cover"
                              alt=""
                            />
                          ) : (
                            post.fullName?.[0]?.toUpperCase() ?? "U"
                          )}
                        </div>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="truncate text-[11px] text-zinc-400">
                              {post.fullName}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="left" className="max-w-[200px]">
                            {post.fullName}
                          </TooltipContent>
                        </Tooltip>
                        {post.address && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="truncate text-[11px] text-zinc-500">
                                · {post.address}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="left" className="max-w-[200px]">
                              {post.address}
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="line-clamp-2 text-xs font-medium leading-snug text-zinc-100" title={post.title}>
                            {post.title}
                          </p>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-[200px]">
                          {post.title}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                          <Heart size={11} /> {post.countReaction}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                          <MessageSquare size={11} /> {post.countComment}
                        </span>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="text-xs font-semibold text-amber-300 truncate max-w-[80px]">
                            {post.price.toLocaleString("vi-VN")}₫
                          </p>
                        </TooltipTrigger>
                        <TooltipContent side="left">
                          {post.price.toLocaleString("vi-VN")}₫
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* ── Popular Searches ── */}
        <Section title="Tìm kiếm phổ biến" icon={Search}>
          {loading ? (
            <SearchSkeleton />
          ) : data?.searches.length === 0 ? (
            <p className="text-xs text-zinc-500">Không có dữ liệu.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data?.searches.map((item, idx) => (
                <button
                  key={idx}
                  className="rounded-xl border border-zinc-700 bg-zinc-800/50 px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-zinc-100"
                >
                  {item.keyword}
                </button>
              ))}
            </div>
          )}
        </Section>

        <p className="pt-2 text-xs text-zinc-600">
          © 2026 FinalYearProject. All rights reserved.
        </p>
      </div>
    </aside>
  );
}