import SiteHeader from "@/components/SiteHeader";
import Skeleton from "@/components/Skeleton";
import { MediaGridSkeleton } from "@/components/media/MediaGridSkeleton";

export default function Loading() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-12 lg:px-10">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="h-8 w-32 rounded-full" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <MediaGridSkeleton count={8} />
      </div>
    </main>
  );
}
