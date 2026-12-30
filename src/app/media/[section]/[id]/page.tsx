import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, ExternalLink, UserRound } from "lucide-react";
import CopyLinkButton from "@/components/CopyLinkButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import MediaTitleLink from "@/components/media/MediaTitleLink";
import VideoPlayer from "@/components/media/VideoPlayer";
import { formatArabicDate } from "@/lib/format";
import { getMediaItem, getMediaSection, getRelatedMedia } from "@/lib/media";
import { isUuid } from "@/lib/uuid";
import { PLATFORM_NAMES, videoPageUrl, videoThumbnailUrl } from "@/lib/video";
import { formatDuration } from "@/lib/youtube";

type Props = { params: Promise<{ section: string; id: string }> };

async function load(slug: string, id: string) {
  if (!isUuid(id)) return null;
  const section = await getMediaSection(slug);
  if (!section) return null;
  const item = await getMediaItem(section.id, id);
  return item ? { section, item } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, id } = await params;
  const data = await load(section, id);
  if (!data) return {};
  const thumbnail = videoThumbnailUrl(data.item);
  return {
    title: `${data.item.title} | ${data.section.name}`,
    description: data.item.description?.slice(0, 160) ?? data.section.description ?? undefined,
    // Without a thumbnail the site's own share picture is kept.
    ...(thumbnail && { openGraph: { images: [thumbnail] } }),
  };
}

export default async function MediaWatchPage({ params }: Props) {
  const { section: slug, id } = await params;
  const data = await load(slug, id);
  if (!data) notFound();
  const { section, item } = data;
  const related = await getRelatedMedia(section.id, item.id);

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 lg:px-10">
        <nav className="flex flex-wrap items-center gap-2 text-sm font-bold text-[var(--emerald)]">
          <Link href="/media">المرئيات</Link>
          <span className="text-[var(--muted)]">/</span>
          <Link href={`/media/${section.slug}`}>{section.name}</Link>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article>
            <VideoPlayer video={item} title={item.title} />

            <h1 className="mt-6 text-2xl font-bold leading-10 text-[var(--emerald-deep)] sm:text-3xl sm:leading-[1.5]">
              {item.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <span className="rounded-full bg-[var(--tint)] px-3 py-1 font-semibold text-[var(--emerald)]">{section.name}</span>
              {item.speaker && (
                <span className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-3 py-1 text-[var(--muted)]">
                  <UserRound size={14} /> {item.speaker}
                </span>
              )}
              {item.recorded_at && (
                <span className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-3 py-1 text-[var(--muted)]">
                  <CalendarDays size={14} /> {formatArabicDate(item.recorded_at)}
                </span>
              )}
              {item.duration_seconds && (
                <span className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-3 py-1 text-[var(--muted)]">
                  <Clock size={14} /> <span dir="ltr">{formatDuration(item.duration_seconds)}</span>
                </span>
              )}
            </div>

            {item.description && (
              <p className="mt-6 whitespace-pre-line rounded-2xl border border-[var(--line)] bg-white p-5 text-sm leading-8 text-[var(--foreground)] sm:text-base">
                {item.description}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <CopyLinkButton
                path={`/media/${section.slug}/${item.id}`}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--emerald)]"
              />
              <a
                href={videoPageUrl(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--emerald)]"
              >
                <ExternalLink size={15} /> مشاهدة على {PLATFORM_NAMES[item.platform]}
              </a>
            </div>
          </article>

          {related.length > 0 && (
            <aside className="min-w-0">
              <h2 className="mb-3 text-lg font-bold text-[var(--emerald-deep)]">المزيد من {section.name}</h2>
              <div className="space-y-1 rounded-2xl border border-[var(--line)] bg-white p-2">
                {related.map((other) => (
                  <MediaTitleLink key={other.id} item={other} section={section} />
                ))}
              </div>
              <Link
                href={`/media/${section.slug}`}
                className="mt-3 block text-center text-sm font-semibold text-[var(--emerald)] hover:underline"
              >
                عرض جميع {section.name}
              </Link>
            </aside>
          )}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
