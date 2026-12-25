import SiteHeader from "@/components/SiteHeader";
import Skeleton from "@/components/Skeleton";
import { MediaCardsSkeleton } from "@/components/media/MediaCardsSkeleton";

export default function Loading() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <section className="hero-pattern flex min-h-[420px] items-center sm:min-h-[480px] md:min-h-[540px]">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-5 px-5">
          <div className="h-8 w-56 animate-pulse rounded-full bg-white/15" />
          <div className="h-14 w-full max-w-lg animate-pulse rounded-2xl bg-white/15" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded-xl bg-white/10" />
          <div className="h-16 w-full max-w-2xl animate-pulse rounded-[28px] bg-white/10" />
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-14 lg:px-10">
        <Skeleton className="mx-auto h-8 w-64" />
        <MediaCardsSkeleton />
      </div>
    </main>
  );
}
