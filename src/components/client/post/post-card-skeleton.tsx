import { Skeleton } from "@/components/ui/skeleton";

export function PostCardSkeleton() {
  return (
    <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-32 rounded" />
          <Skeleton className="h-2.5 w-24 rounded" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>

      {/* Title */}
      <Skeleton className="mb-3 h-7 w-full rounded" />
      <Skeleton className="mb-3 h-7 w-3/4 rounded" />

      {/* Image grid */}
      <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-lg" />
        ))}
      </div>

      {/* Price */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="h-8 w-32 rounded" />
        <Skeleton className="h-5 w-20 rounded" />
      </div>

      {/* Description */}
      <Skeleton className="mb-1 h-4 w-full rounded" />
      <Skeleton className="mb-1 h-4 w-full rounded" />
      <Skeleton className="mb-4 h-4 w-2/3 rounded" />

      {/* Location */}
      <Skeleton className="mb-4 h-3 w-40 rounded" />

      {/* Tags */}
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-14 rounded-full" />
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
    </div>
  );
}
