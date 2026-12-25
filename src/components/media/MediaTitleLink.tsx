import { createElement } from "react";
import Link from "next/link";
import { CalendarDays, Clock, UserRound } from "lucide-react";
import { mediaIcon } from "@/components/media/MediaIcon";
import { formatArabicDate } from "@/lib/format";
import type { MediaItem, MediaSection } from "@/lib/types";
import { formatDuration } from "@/lib/youtube";

type Props = {
  item: MediaItem;
  section: MediaSection;
  /** Show the full title with speaker, date and duration instead of a single truncated line. */
  detailed?: boolean;
};

/** One media item as a title row (no video thumbnail); opens the item's watch page. */
export default function MediaTitleLink({ item, section, detailed = false }: Props) {
  const href = `/media/${section.slug}/${item.id}`;
  // createElement: the icon is looked up by name, so it is not a statically known JSX component.
  const icon = (className: string, size: number) => createElement(mediaIcon(section.icon), { className, size });

  if (!detailed) {
    return (
      <Link
        href={href}
        title={item.title}
        className="group flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-[var(--tint-soft)] hover:text-[var(--emerald)]"
      >
        {icon("shrink-0 text-[var(--emerald)] opacity-60 group-hover:opacity-100", 16)}
        <span className="min-w-0 truncate leading-6">{item.title}</span>
      </Link>
    );
  }

  const hasMeta = item.speaker || item.recorded_at || item.duration_seconds;
  return (
    <Link
      href={href}
      className="group flex h-full items-start gap-3 rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--tint)] text-[var(--emerald)] transition-colors group-hover:bg-[var(--emerald)] group-hover:text-white">
        {icon("", 18)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words text-sm font-bold leading-7 text-[var(--emerald-deep)] group-hover:text-[var(--emerald)] sm:text-base">
          {item.title}
        </span>
        {hasMeta && (
          <span className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
            {item.speaker && (
              <span className="flex items-center gap-1">
                <UserRound size={13} className="shrink-0" /> {item.speaker}
              </span>
            )}
            {item.recorded_at && (
              <span className="flex items-center gap-1">
                <CalendarDays size={13} /> {formatArabicDate(item.recorded_at)}
              </span>
            )}
            {item.duration_seconds && (
              <span className="flex items-center gap-1">
                <Clock size={13} /> <span dir="ltr">{formatDuration(item.duration_seconds)}</span>
              </span>
            )}
          </span>
        )}
      </span>
    </Link>
  );
}
