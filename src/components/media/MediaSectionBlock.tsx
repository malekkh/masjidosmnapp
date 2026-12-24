import { PlayCircle } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import MediaCard from "@/components/media/MediaCard";
import { mediaIcon } from "@/components/media/MediaIcon";
import type { MediaItem, MediaSection } from "@/lib/types";

/** One media section on the homepage or /media: heading with "view all", then the latest videos. */
export default function MediaSectionBlock({ section, items }: { section: MediaSection; items: MediaItem[] }) {
  return (
    <>
      <SectionHeading
        badge={section.name}
        icon={mediaIcon(section.icon)}
        title={section.name}
        description={section.description}
        href={items.length > 0 ? `/media/${section.slug}` : undefined}
      />
      {items.length > 0 ? (
        // Phones: a swipeable row with the next card peeking in. Tablet and up: a grid.
        <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="w-[80%] shrink-0 snap-start sm:w-auto">
              <MediaCard item={item} sectionSlug={section.slug} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--line)] bg-white/60 px-6 py-12 text-center">
          <PlayCircle className="text-[var(--emerald)] opacity-60" size={32} />
          <p className="text-sm text-[var(--muted)]">سيتم نشر {section.name} قريبًا بإذن الله.</p>
        </div>
      )}
    </>
  );
}
