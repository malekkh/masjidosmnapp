import Skeleton from "@/components/Skeleton";

/** Placeholder for MediaSectionCards. */
export function MediaCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
          <div className="flex items-center gap-3 border-b border-[var(--line)] p-5">
            <Skeleton className="h-12 w-12 rounded-xl" />
            <Skeleton className="h-5 w-32" />
          </div>
          <div className="space-y-5 p-6">
            {Array.from({ length: 6 }).map((_, row) => (
              <Skeleton key={row} className="h-4 w-full" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
