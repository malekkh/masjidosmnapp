import Skeleton from "@/components/Skeleton";

export function MediaGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-[var(--line)] bg-white">
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="mx-auto h-4 w-4/5" />
            <Skeleton className="mx-auto h-4 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
