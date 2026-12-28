import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { getProfileWithRole } from "@/lib/auth";
import { db } from "@/lib/db";
import type { MediaItem, MediaSection } from "@/lib/types";
import CreateMediaForm from "@/components/media/admin/CreateMediaForm";
import MediaItemForm from "@/components/media/admin/MediaItemForm";
import { CreateSectionForm, EditSectionForm } from "@/components/media/admin/MediaSectionForms";

export default async function AdminMediaPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  if (!(await getProfileWithRole("admin"))) {
    return (
      <p className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-center font-bold text-red-600">
        إدارة المرئيات متاحة للمسؤول فقط.
      </p>
    );
  }

  const { section: sectionSlug } = await searchParams;
  const sql = await db();
  const sections = await sql<MediaSection[]>`select * from media_sections order by sort_order`;
  const active = sections.find((s) => s.slug === sectionSlug) ?? sections[0];

  const [items, counts] = await Promise.all([
    active
      ? sql<MediaItem[]>`
          select * from media_items where section_id = ${active.id}
          order by recorded_at desc nulls last, created_at desc
        `
      : Promise.resolve([] as MediaItem[]),
    sql<{ section_id: string; count: number }[]>`
      select section_id, count(*)::int as count from media_items group by section_id
    `,
  ]);
  const countBySection = new Map(counts.map((row) => [row.section_id, row.count]));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center gap-3">
        <PlayCircle className="text-[var(--emerald)]" size={32} />
        <div>
          <p className="text-sm font-bold text-[var(--emerald)]">إدارة المحتوى</p>
          <h1 className="text-3xl font-black text-[var(--emerald-deep)]">المرئيات</h1>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        الصق رابط أي فيديو أو ريلز من يوتيوب أو تيك توك أو إنستغرام أو فيسبوك أو إكس ليُعرض داخل الموقع. الروابط من المواقع الأخرى تُفتح في موقعها الأصلي. يجب أن يكون الفيديو عامًا.
      </p>

      {active && <CreateMediaForm key={active.id} sections={sections} defaultSectionId={active.id} />}

      <div className="mt-4">
        <CreateSectionForm />
      </div>

      <div className="mt-10 flex flex-wrap gap-2">
        {sections.map((section) => (
          <Link
            key={section.id}
            href={`/dashboard/media?section=${section.slug}`}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${
              section.id === active?.id ? "bg-[var(--emerald)] text-white" : "bg-white text-[var(--muted)]"
            }`}
          >
            {section.name} ({(countBySection.get(section.id) ?? 0).toLocaleString("ar-LB")})
          </Link>
        ))}
      </div>

      <div className="mt-6 space-y-3 pb-12">
        {active && <EditSectionForm key={active.id} section={active} itemCount={countBySection.get(active.id) ?? 0} />}
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">
            لا توجد مواد في هذا القسم بعد.
          </p>
        ) : (
          items.map((item) => <MediaItemForm key={item.id} item={item} sections={sections} />)
        )}
      </div>
    </div>
  );
}
