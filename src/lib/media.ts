import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { MediaItem, MediaSection } from "@/lib/types";

// Public queries only ever return published items; the dashboard has its own queries.

export const MEDIA_PAGE_SIZE = 30;

export async function getMediaSections(): Promise<MediaSection[]> {
  const sql = await db();
  return sql<MediaSection[]>`select * from media_sections order by sort_order`;
}

// cache(): generateMetadata and the page both look these up in the same request.
export const getMediaSection = cache(async (slug: string): Promise<MediaSection | null> => {
  const sql = await db();
  const [section] = await sql<MediaSection[]>`select * from media_sections where slug = ${slug}`;
  return section ?? null;
});

/** The newest `limit` published items of every section, in one query. */
export async function getLatestMediaBySection(limit: number): Promise<Map<string, MediaItem[]>> {
  const sql = await db();
  const rows = await sql<MediaItem[]>`
    select id, section_id, title, description, speaker, youtube_id, duration_seconds,
           recorded_at, published, created_by, created_at, updated_at
    from (
      select *, row_number() over (
        partition by section_id order by recorded_at desc nulls last, created_at desc
      ) as position
      from media_items
      where published = true
    ) ranked
    where position <= ${limit}
    order by recorded_at desc nulls last, created_at desc
  `;
  const bySection = new Map<string, MediaItem[]>();
  for (const row of rows) {
    const list = bySection.get(row.section_id) ?? [];
    list.push(row);
    bySection.set(row.section_id, list);
  }
  return bySection;
}

export async function getSectionMedia(sectionId: string, page: number) {
  const sql = await db();
  const offset = (page - 1) * MEDIA_PAGE_SIZE;
  const [items, [{ total }]] = await Promise.all([
    sql<MediaItem[]>`
      select * from media_items
      where section_id = ${sectionId} and published = true
      order by recorded_at desc nulls last, created_at desc
      limit ${MEDIA_PAGE_SIZE} offset ${offset}
    `,
    sql<{ total: number }[]>`
      select count(*)::int as total from media_items where section_id = ${sectionId} and published = true
    `,
  ]);
  return { items, total, pageCount: Math.max(1, Math.ceil(total / MEDIA_PAGE_SIZE)) };
}

export const getMediaItem = cache(async (sectionId: string, id: string): Promise<MediaItem | null> => {
  const sql = await db();
  const [item] = await sql<MediaItem[]>`
    select * from media_items where id = ${id} and section_id = ${sectionId} and published = true
  `;
  return item ?? null;
});

/** Other recent items from the same section, for the "more" list beside the player. */
export async function getRelatedMedia(sectionId: string, excludeId: string, limit = 6): Promise<MediaItem[]> {
  const sql = await db();
  return sql<MediaItem[]>`
    select * from media_items
    where section_id = ${sectionId} and published = true and id <> ${excludeId}
    order by recorded_at desc nulls last, created_at desc
    limit ${limit}
  `;
}

/** Figures for the homepage "by the numbers" section. */
export async function getSiteStats() {
  const sql = await db();
  const [stats] = await sql<{ sectionCounts: Record<string, number>; fatawa: number; rulings: number }[]>`
    select
      (select coalesce(jsonb_object_agg(s.slug, (
         select count(*) from media_items i where i.section_id = s.id and i.published = true
       )), '{}'::jsonb) from media_sections s) as "sectionCounts",
      (select count(*)::int from questions where status = 'answered') as fatawa,
      (select count(*)::int from ibadah_rulings where verified = true) as rulings
  `;
  return stats;
}
