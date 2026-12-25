import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyLinkButton from "@/components/CopyLinkButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import AnnouncementMeta from "@/components/announcements/AnnouncementMeta";
import AnnouncementPoster from "@/components/announcements/AnnouncementPoster";
import { getAnnouncement } from "@/lib/announcements";
import { isUuid } from "@/lib/uuid";

type Props = { params: Promise<{ id: string }> };

async function load(params: Props["params"]) {
  const { id } = await params;
  return isUuid(id) ? getAnnouncement(id) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const announcement = await load(params);
  if (!announcement) return {};
  return {
    title: `${announcement.title} | إعلانات المسجد`,
    description: announcement.description?.slice(0, 160),
  };
}

export default async function AnnouncementPage({ params }: Props) {
  const announcement = await load(params);
  if (!announcement) notFound();

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-5 pb-16 pt-8 text-center">
        <Link href="/announcements" className="block text-right text-sm font-bold text-[var(--emerald)]">
          ← جميع الإعلانات
        </Link>
        {announcement.image_id && (
          <AnnouncementPoster announcement={announcement} priority className="mx-auto mt-8 h-auto w-auto max-w-full rounded-2xl shadow-xl" />
        )}
        <h1 className="mt-8 break-words text-2xl font-bold leading-[1.6] text-[var(--emerald-deep)] sm:text-4xl sm:leading-[1.5]">{announcement.title}</h1>
        <AnnouncementMeta announcement={announcement} className="mt-5 justify-center" />
        {announcement.description && (
          <p className="mt-8 whitespace-pre-line break-words text-base leading-9 sm:text-lg sm:leading-10">{announcement.description}</p>
        )}
        <CopyLinkButton
          path={`/announcements/${announcement.id}`}
          className="mx-auto mt-8 flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--emerald)]"
        />
      </article>
      <SiteFooter />
    </main>
  );
}
