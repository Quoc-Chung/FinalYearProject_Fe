"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

import {
  MapPin,
  Loader2,
  UserPlus,
  UserCheck,
  Sparkles,
  Images,
  Heart,
  MessageCircle,
  Play,
  TrendingUp,
  Users,
  Star,
} from "lucide-react";

import { useState } from "react";

interface SellerListing {
  postId?: number;
  title: string;
  price: number;
  formattedPrice: string;
  postedAt?: string;
  thumbnailUrl?: string;
  mediaType?: "IMAGE" | "VIDEO";
  countReaction?: number;
  countComment?: number;
}

interface SellerStats {
  exchanges: number;
  posts: number;
  responseRate: string;
  responseTime: string;
}

interface SellerMeetLocation {
  name: string;
  address: string;
}

interface SellerInfoPanelProps {
  username: string;
  avatar?: string;
  joinDate: string;
  trustScore: string;

  stats: SellerStats;

  listings: SellerListing[];

  meetLocation: SellerMeetLocation;

  sharedImages: string[];

  notes: string[];

  userId?: number;

  isFollowing?: boolean;
  isLoading?: boolean;
  isPanelLoading?: boolean;

  onFollowToggle?: () => void;
}

export function SellerInfoPanel({
  username,
  avatar,
  joinDate,
  trustScore,
  stats,
  listings,
  meetLocation,
  notes,
  isFollowing = false,
  isLoading = false,
  isPanelLoading = false,
  onFollowToggle,
}: SellerInfoPanelProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleConfirmFollow = () => {
    setShowConfirm(false);
    onFollowToggle?.();
  };

  if (isPanelLoading) {
    return <SellerInfoPanelSkeleton />;
  }

  return (
    <>
      <aside className="no-scrollbar flex h-[90vh] min-h-0 flex-col overflow-y-auto rounded-2xl  bg-white dark:border-zinc-800 dark:bg-[#0a0a0b]">
        {/* Header */}
        <div className="relative overflow-visible border-b border-zinc-200 px-5 py-6 dark:border-zinc-800">
          <div className="absolute inset-0 from-orange-500/10 via-transparent to-transparent" />

          <div className="relative text-center">
            <Avatar className="mx-auto mb-3 size-20 border-2 border-zinc-300 shadow-lg dark:border-zinc-700">
              {avatar ? <AvatarImage src={avatar} alt={username} /> : null}

              <AvatarFallback className="bg-zinc-100 text-lg font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
                {username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex items-center justify-center gap-2">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {username}
              </p>

              <div className="size-2 rounded-full bg-emerald-500" />
            </div>

            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              {joinDate}
            </p>

            <div className="mt-3 inline-flex items-center gap-1 rounded-full border border-orange-500/20 px-3 py-1 text-[11px] font-medium text-orange-600 dark:border-orange-400/20 dark:text-orange-300">
              <Sparkles className="size-3.5" />
              {trustScore}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 px-4 py-5">
          {/* Stats */}
          <section>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Hoạt động
            </p>

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  label: "Bài đăng",
                  value: stats.exchanges,
                  icon: TrendingUp,
                  color: "text-emerald-600 dark:text-emerald-400",
                },
                {
                  label: "Người theo dõi",
                  value: stats.posts,
                  icon: Users,
                  color: "text-blue-600 dark:text-blue-400",
                },
                {
                  label: "Đánh giá trung bình",
                  value: stats.responseRate || "0.0",
                  icon: Star,
                  color: "text-amber-600 dark:text-amber-400",
                },
                {
                  label: "Lượt đánh giá",
                  value: stats.responseTime || "0 đánh giá",
                  icon: UserCheck,
                  color: "text-purple-600 dark:text-purple-400",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60"
                >
                  <div
                    className={`flex items-center gap-1 text-lg font-semibold ${item.color}`}
                  >
                    <item.icon className="size-3.5" />
                    {item.value}
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Posts */}
          <section>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
              Bài đăng gần đây
            </p>

            <div className="space-y-2 max-h-[220px] overflow-y-auto no-scrollbar">
              {listings.length > 0 ? (
                listings.map((item: SellerListing, index: number) => (
                  <button
                    key={item.postId || index}
                    type="button"
                    onClick={() => {
                      if (item.postId) {
                        window.location.href = `/post/${item.postId}`;
                      }
                    }}
                    className="group flex w-full gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-2 transition hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                  >
                    {/* Thumbnail */}
                    <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                      {item.mediaType === "VIDEO" ? (
                        <video
                          src={item.thumbnailUrl}
                          className="h-full w-full object-cover"
                          muted
                          preload="metadata"
                        />
                      ) : item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      ) : (
                        <div className="text-lg">📦</div>
                      )}
                      {/* Video indicator */}
                      {item.mediaType === "VIDEO" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <Play className="size-5 fill-white text-white" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1 text-left">
                      <p className="line-clamp-2 text-xs font-medium text-zinc-900 group-hover:text-black dark:text-zinc-100 dark:group-hover:text-white">
                        {item.title}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-orange-600 dark:text-orange-300">
                        {item.formattedPrice}
                      </p>

                      <div className="mt-1 flex items-center gap-3">
                        <span className="flex items-center gap-0.5 text-[10px] text-zinc-500 dark:text-zinc-500">
                          <Heart className="size-3" />
                          {item.countReaction ?? 0}
                        </span>
                        <span className="flex items-center gap-0.5 text-[10px] text-zinc-500 dark:text-zinc-500">
                          <MessageCircle className="size-3" />
                          {item.countComment ?? 0}
                        </span>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-zinc-500 dark:text-zinc-500">
                    Không có bài đăng
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Meet Location */}
          <section>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
              Địa chỉ
            </p>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 text-orange-500 dark:text-orange-400" />

                <div>
                  <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {meetLocation.name}
                  </p>

                  <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-500">
                    {meetLocation.address}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </aside>

      {/* Confirm Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/60">
          <div className="mx-4 w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {isFollowing ? "Hủy theo dõi" : "Theo dõi"} {username}?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {isFollowing
                ? `Bạn sẽ không còn nhận hoạt động mới từ ${username}.`
                : `Bạn sẽ nhận thông báo khi ${username} đăng bài mới.`}
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Hủy
              </button>

              <button
                type="button"
                onClick={handleConfirmFollow}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  isFollowing
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                }`}
              >
                {isFollowing ? "Hủy theo dõi" : "Theo dõi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Skeleton loading component
function SellerInfoPanelSkeleton() {
  return (
    <aside className="no-scrollbar flex h-[90vh] min-h-0 flex-col overflow-y-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#0a0a0b]">
      {/* Header Skeleton */}
      <div className="border-b border-zinc-200 px-5 py-6 dark:border-zinc-800">
        <div className="text-center">
          <Skeleton className="mx-auto mb-3 size-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="mx-auto mb-2 h-5 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="mx-auto h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="mx-auto mt-3 h-7 w-40 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Skeleton className="h-9 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            <Skeleton className="h-9 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="space-y-6 px-4 py-5">
        {/* Stats Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton
                key={i}
                className="h-16 rounded-xl bg-zinc-200 dark:bg-zinc-800"
              />
            ))}
          </div>
        </section>

        {/* Listings Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900/70"
              >
                <Skeleton className="size-14 shrink-0 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                <div className="flex-1">
                  <Skeleton className="mb-2 h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
                  <Skeleton className="mb-1 h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
                  <Skeleton className="h-2 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Meet Location Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-16 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        </section>

        {/* Shared Images Skeleton */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Skeleton className="size-3.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
            <Skeleton className="h-3 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton
                key={i}
                className="aspect-square rounded-xl bg-zinc-200 dark:bg-zinc-800"
              />
            ))}
          </div>
        </section>

        {/* Notes Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <Skeleton className="mt-1.5 size-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}
