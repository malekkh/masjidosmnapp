import Link from "next/link";
import { ExternalLink, HandHeart } from "lucide-react";
import { getProfileWithRole } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  CollectionForm,
  CreateItemForm,
  CreateSectionForm,
  EditSectionForm,
  ItemForm,
  type AdminDhikrItem,
  type AdminDhikrSection,
} from "@/components/dhikr/DhikrAdminForms";

type Props = { searchParams: Promise<{ collection?: string; section?: string }> };

export default async function AdminDhikrPage({ searchParams }: Props) {
  if (!(await getProfileWithRole("admin"))) {
    return <p className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-center font-bold text-red-600">إدارة الأدعية متاحة للمسؤول فقط.</p>;
  }

  const params = await searchParams;
  const sql = await db();
  const collections = await sql<{ id: string; slug: string; title: string; description: string | null }[]>`
    select id, slug, title, description from dhikr_collections order by sort_order
  `;
  const collection = collections.find((c) => c.slug === params.collection) ?? collections[0];

  const sections = collection
    ? await sql<(AdminDhikrSection & { count: number })[]>`
        select s.id, s.title, s.sort_order, count(i.id)::int as count
        from dhikr_sections s left join dhikr_items i on i.section_id = s.id
        where s.collection_id = ${collection.id}
        group by s.id order by s.sort_order, s.id
      `
    : [];
  const section = sections.find((s) => s.id === params.section) ?? sections[0];
  const items = section
    ? await sql<AdminDhikrItem[]>`
        select id, section_id, position, kind, title, text, reference, note, repeat_count
        from dhikr_items where section_id = ${section.id} order by position
      `
    : [];
  const sectionOptions = sections.map(({ id, title, sort_order }) => ({ id, title, sort_order }));
  const tab = (active: boolean) =>
    `rounded-xl px-4 py-2 text-sm font-bold ${active ? "bg-[var(--emerald)] text-white" : "bg-white text-[var(--muted)]"}`;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center gap-3">
        <HandHeart className="text-[var(--emerald)]" size={32} />
        <div>
          <p className="text-sm font-bold text-[var(--emerald)]">إدارة المحتوى</p>
          <h1 className="text-3xl font-black text-[var(--emerald-deep)]">الأدعية والرقية</h1>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        عدّل نصوص صفحات الأدعية والرقية أو احذفها. تُرقَّم النصوص تلقائيًا داخل كل قسم.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {collections.map((c) => (
          <Link key={c.id} href={`/dashboard/dhikr?collection=${c.slug}`} className={tab(c.id === collection?.id)}>
            {c.title}
          </Link>
        ))}
      </div>

      {collection && (
        <div className="mt-6 space-y-3">
          <Link
            href={`/dhikr/${collection.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--emerald)] hover:underline"
          >
            <ExternalLink size={15} /> عرض الصفحة في الموقع
          </Link>
          <CollectionForm key={collection.id} collection={collection} />
          <CreateSectionForm key={`new-${collection.id}`} collectionId={collection.id} />
        </div>
      )}

      {sections.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-2">
          {sections.map((s) => (
            <Link key={s.id} href={`/dashboard/dhikr?collection=${collection.slug}&section=${s.id}`} className={tab(s.id === section?.id)}>
              {s.title ?? "القسم الرئيسي"} ({s.count.toLocaleString("ar-LB")})
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-3 pb-12">
        {section && (
          <>
            <EditSectionForm key={`edit-${section.id}`} section={section} itemCount={section.count} />
            <CreateItemForm key={`add-${section.id}`} sections={sectionOptions} sectionId={section.id} />
          </>
        )}
        {collection && sections.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">
            لا توجد أقسام في هذه الصفحة. أضف قسمًا أولًا.
          </p>
        )}
        {section && items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">لا توجد نصوص في هذا القسم بعد.</p>
        )}
        {items.map((item) => (
          <ItemForm key={`${item.id}-${item.position}-${item.section_id}`} item={item} sections={sectionOptions} />
        ))}
      </div>
    </div>
  );
}
