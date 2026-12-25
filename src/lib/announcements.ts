import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { Announcement } from "@/lib/types";

/**
 * Published announcements that are still relevant: everything upcoming, plus the last 7 days.
 * Upcoming ones come first, those with a poster leading (the first is shown large), nearest first.
 */
export async function getCurrentAnnouncements(limit: number): Promise<Announcement[]> {
  const sql = await db();
  return sql<Announcement[]>`
    select a.*, i.id as image_id, i.width as image_width, i.height as image_height
    from announcements a
    left join announcement_images i on i.announcement_id = a.id
    where a.published = true and a.starts_at >= now() - interval '7 days'
    order by a.starts_at < now(), i.id is null, abs(extract(epoch from a.starts_at - now()))
    limit ${limit}
  `;
}

/** One published announcement. No date limit, so a shared link keeps working after the event. */
export const getAnnouncement = cache(async (id: string): Promise<Announcement | null> => {
  const sql = await db();
  const [announcement] = await sql<Announcement[]>`
    select a.*, i.id as image_id, i.width as image_width, i.height as image_height
    from announcements a
    left join announcement_images i on i.announcement_id = a.id
    where a.id = ${id} and a.published = true
  `;
  return announcement ?? null;
});
