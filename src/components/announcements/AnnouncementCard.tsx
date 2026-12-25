import Link from "next/link";
import { ArrowLeft, Megaphone } from "lucide-react";
import AnnouncementMeta from "@/components/announcements/AnnouncementMeta";
import AnnouncementPoster from "@/components/announcements/AnnouncementPoster";
import type { Announcement } from "@/lib/types";

type Props = {
  announcement: Announcement;
  /** Large version for the first announcement: poster beside the text. */
  featured?: boolean;
};

export default function AnnouncementCard({ announcement, featured = false }: Props) {
  const href = `/announcements/${announcement.id}`;

  if (featured) {
    return (
      <Link
        href={href}
        className="group grid overflow-hidden rounded-3xl border-2 border-[var(--amber)] bg-white shadow-lg transition-shadow hover:shadow-xl md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
      >
        {announcement.image_id ? (
          <div className="flex items-center justify-center bg-[var(--tint)] p-4 sm:p-6">
            <AnnouncementPoster announcement={announcement} className="h-auto max-h-[560px] w-auto max-w-full rounded-xl shadow-md" />
          </div>
        ) : (
          <div className="hero-pattern flex min-h-40 items-center justify-center text-[var(--amber)]">
            <Megaphone size={64} strokeWidth={1.4} />
          </div>
        )}
        <div className="flex min-w-0 flex-col justify-center p-6 sm:p-10">
          <h3 className="break-words text-2xl font-bold leading-[1.5] text-[var(--emerald-deep)] sm:text-3xl sm:leading-[1.5]">{announcement.title}</h3>
          <AnnouncementMeta announcement={announcement} className="mt-4" />
          {announcement.description && (
            <p className="mt-5 line-clamp-6 whitespace-pre-line break-words text-sm leading-8 sm:text-base sm:leading-8">{announcement.description}</p>
          )}
          <span className="mt-7 flex items-center gap-2 self-start rounded-xl bg-[var(--emerald)] px-6 py-3 text-sm font-bold text-white transition-colors group-hover:bg-[var(--emerald-deep)]">
            تفاصيل الإعلان <ArrowLeft size={17} />
          </span>
        </div>
      </Link>
    );
  }

  return (
    <Link href={href} className="group flex h-full gap-4 overflow-hidden rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      {announcement.image_id ? (
        <AnnouncementPoster announcement={announcement} className="h-32 w-24 shrink-0 rounded-lg object-cover object-top" />
      ) : (
        <span className="flex h-32 w-24 shrink-0 items-center justify-center rounded-lg bg-[var(--tint)] text-[var(--emerald)]">
          <Megaphone size={28} />
        </span>
      )}
      <span className="min-w-0 self-center">
        <h3 className="line-clamp-2 break-words text-lg font-bold leading-8 text-[var(--emerald-deep)] group-hover:text-[var(--emerald)]">{announcement.title}</h3>
        <AnnouncementMeta announcement={announcement} className="mt-2" />
      </span>
    </Link>
  );
}
