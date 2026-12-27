import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";

export type DhikrKind = "quran" | "sunnah" | "text";

export type DhikrItem = {
  id: string;
  position: number;
  kind: DhikrKind;
  title: string | null;
  text: string;
  reference: string | null;
  note: string | null;
  repeat_count: number | null;
};

export type DhikrSection = { id: string; title: string | null; items: DhikrItem[] };

export type DhikrCollection = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  source_name: string | null;
  source_url: string | null;
};

/** A published collection with its sections and items in order, or null. */
export const getDhikrCollection = cache(async (slug: string) => {
  const sql = await db();
  const [collection] = await sql<DhikrCollection[]>`
    select id, slug, title, description, source_name, source_url
    from dhikr_collections where slug = ${slug} and published
  `;
  if (!collection) return null;

  const rows = await sql<(DhikrItem & { section_id: string; section_title: string | null })[]>`
    select s.id as section_id, s.title as section_title,
           i.id, i.position, i.kind, i.title, i.text, i.reference, i.note, i.repeat_count
    from dhikr_sections s join dhikr_items i on i.section_id = s.id
    where s.collection_id = ${collection.id}
    order by s.sort_order, i.position
  `;
  const sections: DhikrSection[] = [];
  for (const { section_id, section_title, ...item } of rows) {
    let section = sections.at(-1);
    if (section?.id !== section_id) {
      section = { id: section_id, title: section_title, items: [] };
      sections.push(section);
    }
    section.items.push(item);
  }
  return { ...collection, sections, count: rows.length };
});
