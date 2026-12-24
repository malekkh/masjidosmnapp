import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, PlayCircle } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import MediaCard from "@/components/media/MediaCard";
import { mediaIcon } from "@/components/media/MediaIcon";
import { getMediaSection, getSectionMedia } from "@/lib/media";

type Props = {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = await getMediaSection((await params).section);
  return section ? { title: `${section.name} | مسجد عثمان بن عفان`, description: section.description ?? undefined } : {};
}

export default async function MediaSectionPage({ params, searchParams }: Props) {
  const [{ section: slug }, { page: pageParam }] = await Promise.all([params, searchParams]);
  const section = await getMediaSection(slug);
  if (!section) notFound();

  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);
  const { items, total, pageCount } = await getSectionMedia(section.id, page);
  if (page > pageCount) notFound();

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 lg:px-10">
        <Link href="/media" className="text-sm font-bold text-[var(--emerald)]">
          ← جميع المرئيات
        </Link>

        <div className="mt-8">
          <SectionHeading
            as="h1"
            badge={`${total.toLocaleString("ar-LB")} مادة مرئية`}
            icon={mediaIcon(section.icon)}
            title={section.name}
            description={section.description}
          />
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--line)] bg-white/60 px-6 py-16 text-center">
            <PlayCircle className="text-[var(--emerald)] opacity-60" size={36} />
            <p className="text-sm text-[var(--muted)]">سيتم نشر {section.name} قريبًا بإذن الله.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <MediaCard key={item.id} item={item} sectionSlug={section.slug} />
            ))}
          </div>
        )}

        {pageCount > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2" aria-label="الصفحات">
            {page > 1 && (
              <Link
                href={`/media/${section.slug}?page=${page - 1}`}
                className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--emerald)] hover:bg-[var(--tint-soft)]"
              >
                <ChevronRight size={16} /> السابق
              </Link>
            )}
            <span className="px-3 text-sm text-[var(--muted)]">
              صفحة {page.toLocaleString("ar-LB")} من {pageCount.toLocaleString("ar-LB")}
            </span>
            {page < pageCount && (
              <Link
                href={`/media/${section.slug}?page=${page + 1}`}
                className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold text-[var(--emerald)] hover:bg-[var(--tint-soft)]"
              >
                التالي <ChevronLeft size={16} />
              </Link>
            )}
          </nav>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
