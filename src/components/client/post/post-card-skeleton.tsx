import { Skeleton } from "@/components/ui/skeleton";

export function PostCardSkeleton() {
  return (
    <div className="w-full rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/90">
      {/* Header */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-8 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
          <Skeleton className="h-2.5 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {/* Title */}
      <Skeleton className="mb-3 h-7 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <Skeleton className="mb-3 h-7 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />

      {/* Image grid */}
      <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>

      {/* Price */}
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="h-8 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-5 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {/* Description */}
      <Skeleton className="mb-1 h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <Skeleton className="mb-1 h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <Skeleton className="mb-4 h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />

      {/* Location */}
      <Skeleton className="mb-4 h-3 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />

      {/* Tags */}
      <div className="mb-4 flex gap-2">
        <Skeleton className="h-6 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-6 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-6 w-14 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <Skeleton className="h-8 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-8 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <Skeleton className="h-8 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </div>
  );
}
