import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, Play, UserRound } from "lucide-react";
import { formatArabicDate } from "@/lib/format";
import type { MediaItem } from "@/lib/types";
import { formatDuration, youtubeThumbnailUrl } from "@/lib/youtube";

type Props = {
  item: MediaItem;
  sectionSlug: string;
  sectionName?: string;
  /** Compact horizontal layout for the "more" list on the watch page. */
  compact?: boolean;
};

export default function MediaCard({ item, sectionSlug, sectionName, compact = false }: Props) {
  const href = `/media/${sectionSlug}/${item.id}`;

  if (compact) {
    return (
      <Link href={href} className="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--tint-soft)]">
        <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-[var(--tint)]">
          <Image src={youtubeThumbnailUrl(item.youtube_id)} alt="" fill sizes="144px" className="object-cover" />
          {item.duration_seconds && (
            <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] text-white" dir="ltr">
              {formatDuration(item.duration_seconds)}
            </span>
          )}
        </div>
        <div className="min-w-0 py-0.5">
          <h3 className="line-clamp-2 text-sm font-bold leading-6 text-[var(--emerald-deep)] group-hover:text-[var(--emerald)]">
            {item.title}
          </h3>
          {item.speaker && <p className="mt-1 truncate text-xs text-[var(--muted)]">{item.speaker}</p>}
        </div>
      </Link>
    );
  }

  return (
    <Link href={href} className="group block h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
        <div className="relative aspect-video overflow-hidden bg-[var(--tint)]">
          <Image
            src={youtubeThumbnailUrl(item.youtube_id)}
            alt=""
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-[var(--emerald)] shadow-lg transition-transform duration-300 group-hover:scale-110">
              <Play size={20} className="translate-x-[1px] fill-current" />
            </span>
          </span>
          {item.duration_seconds && (
            <span
              className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-xs text-white"
              dir="ltr"
            >
              <Clock size={12} /> {formatDuration(item.duration_seconds)}
            </span>
          )}
        </div>

        <div className="flex flex-grow flex-col p-4">
          {sectionName && (
            <span className="mx-auto mb-2 rounded-full border border-[var(--tint)] bg-[var(--tint-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--emerald)]">
              {sectionName}
            </span>
          )}
          <h3 className="mb-3 line-clamp-2 text-center text-base font-bold leading-7 text-[var(--emerald-deep)] transition-colors group-hover:text-[var(--emerald)]">
            {item.title}
          </h3>
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">
            <span className="flex min-w-0 items-center gap-1">
              {item.speaker && (
                <>
                  <UserRound size={13} className="shrink-0" />
                  <span className="truncate">{item.speaker}</span>
                </>
              )}
            </span>
            {item.recorded_at && (
              <span className="flex shrink-0 items-center gap-1">
                <CalendarDays size={13} /> {formatArabicDate(item.recorded_at)}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}
