"use client"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"

import {
  MapPin,
  Loader2,
  UserPlus,
  UserCheck,
  Sparkles,
  Images,
} from "lucide-react"

import { useState } from "react"

interface SellerListing {
  title: string
  price: string
  image?: string
  postedAt?: string
  postId?: number
}

interface SellerStats {
  exchanges: number
  posts: number
  responseRate: string
  responseTime: string
}

interface SellerMeetLocation {
  name: string
  address: string
}

interface SellerInfoPanelProps {
  username: string
  avatar?: string
  joinDate: string
  trustScore: string

  stats: SellerStats

  listings: SellerListing[]

  meetLocation: SellerMeetLocation

  sharedImages: string[]

  notes: string[]

  userId?: number

  isFollowing?: boolean
  isLoading?: boolean
  isPanelLoading?: boolean

  onFollowToggle?: () => void
}

export function SellerInfoPanel({
  username,
  avatar,
  joinDate,
  trustScore,
  stats,
  listings,
  meetLocation,
  sharedImages,
  notes,
  isFollowing = false,
  isLoading = false,
  isPanelLoading = false,
  onFollowToggle,
}: SellerInfoPanelProps) {
  const [showConfirm, setShowConfirm] = useState(false)

  const handleFollowClick = () => {
    setShowConfirm(true)
  }

  const handleConfirmFollow = () => {
    setShowConfirm(false)
    onFollowToggle?.()
  }

  if (isPanelLoading) {
    return <SellerInfoPanelSkeleton />
  }

  return (
    <>
      <aside className="flex h-[90vh] min-h-0 flex-col overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0a0a0a]">
        {/* Header */}
        <div className="relative overflow-visible border-b border-zinc-800 px-5 py-6">
          <div className="absolute inset-0 from-orange-500/10 via-transparent to-transparent" />

          <div className="relative text-center">
            <Avatar className="mx-auto mb-3 size-20 border-2 border-zinc-700 shadow-lg">
              {avatar ? (
                <AvatarImage src={avatar} alt={username} />
              ) : null}

              <AvatarFallback className="bg-zinc-800 text-lg font-semibold text-zinc-100">
                {username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex items-center justify-center gap-2">
              <p className="text-sm font-semibold text-zinc-100">
                {username}
              </p>

              <div className="size-2 rounded-full bg-emerald-500" />
            </div>

            <p className="mt-1 text-xs text-zinc-500">
              {joinDate}
            </p>

            <div className="mt-3 inline-flex items-center gap-1 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-[11px] font-medium text-orange-300">
              <Sparkles className="size-3.5" />
              {trustScore}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-200 transition hover:bg-zinc-800"
              >
                <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Nhắn tin
              </button>

              <button
                type="button"
                onClick={handleFollowClick}
                disabled={isLoading}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  isFollowing
                    ? "border border-zinc-600 bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                    : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
                } disabled:opacity-50`}
              >
                {isLoading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : isFollowing ? (
                  <>
                    <UserCheck className="size-3.5" />
                    Đã theo dõi
                  </>
                ) : (
                  <>
                    <UserPlus className="size-3.5" />
                    Theo dõi
                  </>
                )}
              </button>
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
                },
                {
                  label: "Người theo dõi",
                  value: stats.posts,
                },
                {
                  label: "Đánh giá trung bình",
                  value: stats.responseRate,
                },
                {
                  label: "Lượt đánh giá",
                  value: stats.responseTime,
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3"
                >
                  <p className="text-lg font-bold text-zinc-100">
                    {item.value}
                  </p>

                  <p className="mt-1 text-[11px] text-zinc-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Posts */}
          <section>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Bài đăng gần đây
            </p>

            <div className="space-y-2">
              {listings.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  className="group flex w-full gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-2 transition hover:border-zinc-700 hover:bg-zinc-900"
                >
                  <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-800">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="text-lg">📦</div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 text-left">
                    <p className="line-clamp-2 text-xs font-medium text-zinc-100 group-hover:text-white">
                      {item.title}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-orange-300">
                      {item.price}
                    </p>

                    <p className="mt-1 text-[11px] text-zinc-500">
                      {item.postedAt || "Đăng gần đây"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Meet Location */}
          <section>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Địa điểm giao lưu
            </p>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 text-orange-400" />

                <div>
                  <p className="text-xs font-medium text-zinc-100">
                    {meetLocation.name}
                  </p>

                  <p className="mt-1 text-[11px] text-zinc-500">
                    {meetLocation.address}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Shared Images */}
          {/* <section>
            <div className="mb-3 flex items-center gap-2">
              <Images className="size-3.5 text-zinc-500" />

              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Ảnh đã chia sẻ
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {sharedImages.map((imageUrl, index) => (
                <button
                  key={index}
                  type="button"
                  className="group aspect-square overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900"
                >
                  <img
                    src={imageUrl}
                    alt={`Shared image ${index + 1}`}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </section> */}

          {/* Notes */}
          <section>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Lưu ý trao đổi
            </p>

            <div className="space-y-2">
              {notes.map((note, index) => (
                <div
                  key={index}
                  className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 p-2"
                >
                  <div className="mt-1 size-1.5 rounded-full bg-orange-400" />

                  <p className="text-[11px] leading-relaxed text-zinc-400">
                    {note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>

      {/* Confirm Dialog */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="mx-4 w-full max-w-sm rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl">
            <h3 className="text-lg font-semibold text-zinc-100">
              {isFollowing ? "Hủy theo dõi" : "Theo dõi"} {username}?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {isFollowing
                ? `Bạn sẽ không còn nhận hoạt động mới từ ${username}.`
                : `Bạn sẽ nhận thông báo khi ${username} đăng bài mới.`}
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-300 transition hover:bg-zinc-800"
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
  )
}

// Skeleton loading component
function SellerInfoPanelSkeleton() {
  return (
    <aside className="flex h-[90vh] min-h-0 flex-col overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0a0a0a]">
      {/* Header Skeleton */}
      <div className="border-b border-zinc-800 px-5 py-6">
        <div className="text-center">
          <Skeleton className="mx-auto mb-3 size-20 rounded-full" />
          <Skeleton className="mx-auto mb-2 h-5 w-32" />
          <Skeleton className="mx-auto h-4 w-24" />
          <Skeleton className="mx-auto mt-3 h-7 w-40 rounded-full" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Skeleton className="h-9 rounded-lg" />
            <Skeleton className="h-9 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="space-y-6 px-4 py-5">
        {/* Stats Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-20" />
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        </section>

        {/* Listings Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-28" />
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-2">
                <Skeleton className="size-14 rounded-lg shrink-0" />
                <div className="flex-1">
                  <Skeleton className="mb-2 h-3 w-full" />
                  <Skeleton className="mb-1 h-4 w-24" />
                  <Skeleton className="h-2 w-16" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Meet Location Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-28" />
          <Skeleton className="h-16 rounded-xl" />
        </section>

        {/* Shared Images Skeleton */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Skeleton className="size-3.5" />
            <Skeleton className="h-3 w-20" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="aspect-square rounded-xl" />
            ))}
          </div>
        </section>

        {/* Notes Skeleton */}
        <section>
          <Skeleton className="mb-3 h-3 w-24" />
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 p-2">
                <Skeleton className="mt-1.5 size-1.5 rounded-full" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </aside>
  )
}
