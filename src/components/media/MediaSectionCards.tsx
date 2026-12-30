import Link from "next/link";
import { Star } from "lucide-react";
import { mediaIcon } from "@/components/media/MediaIcon";
import MediaTitleLink from "@/components/media/MediaTitleLink";
import type { MediaItem, MediaSection } from "@/lib/types";

type Props = {
  sections: MediaSection[];
  /** Newest items, keyed by section id. */
  latest: Map<string, MediaItem[]>;
  /** Published totals, keyed by section slug. */
  counts: Record<string, number>;
};

/** Every media section as a card: name and total, its newest titles, then a "view all" link. */
export default function MediaSectionCards({ sections, latest, counts }: Props) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {sections.map((section) => {
        const Icon = mediaIcon(section.icon);
        const items = latest.get(section.id) ?? [];
        return (
          <article
            key={section.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <header className="flex items-center gap-3 border-b border-[var(--line)] bg-gradient-to-l from-[var(--tint-soft)] to-white p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--amber)_20%,white)] text-[var(--gold-dark)]">
                <Icon size={24} />
              </span>
              <h3 className="min-w-0 flex-1 text-lg font-bold text-[var(--gold-dark)]">{section.name}</h3>
              <span className="shrink-0 rounded-full border border-[var(--line)] bg-white px-3 py-1 text-xs text-[var(--muted)]">
                <strong className="text-[var(--emerald)]">{(counts[section.slug] ?? 0).toLocaleString("ar-LB")}</strong> مادة
              </span>
            </header>

            {items.length > 0 ? (
              <>
                <div className="flex-1 px-4 py-4">
                  <p className="mb-2 flex items-center gap-1.5 px-2 text-xs font-semibold text-[var(--muted)]">
                    <Star size={13} className="fill-current text-[var(--amber)]" /> أحدث المواد
                  </p>
                  <ul>
                    {items.map((item) => (
                      <li key={item.id}>
                        <MediaTitleLink item={item} section={section} />
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={`/media/${section.slug}`}
                  className="border-t border-[var(--line)] py-5 text-center text-sm font-bold text-[var(--emerald)] transition-colors hover:bg-[var(--tint-soft)]"
                >
                  عرض جميع مواد القسم
                </Link>
              </>
            ) : (
              <p className="flex flex-1 items-center justify-center px-6 py-12 text-center text-sm text-[var(--muted)]">
                سيتم نشر {section.name} قريبًا بإذن الله.
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}
