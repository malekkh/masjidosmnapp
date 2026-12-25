import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { Announcement } from "@/lib/types";

type Sql = Awaited<ReturnType<typeof db>>;

/** Through the end of the event's day in Lebanon; announcements disappear by themselves after that. */
export const NOT_OVER = (sql: Sql) => sql`(a.starts_at at time zone 'Asia/Beirut')::date >= (now() at time zone 'Asia/Beirut')::date`;

/** The announcements page: upcoming ones, except the important one, which is only on the homepage. */
export async function getUpcomingAnnouncements(): Promise<Announcement[]> {
  const sql = await db();
  // Those with a poster lead (the first is shown large), nearest first.
  return sql<Announcement[]>`
    select a.*, i.id as image_id, i.width as image_width, i.height as image_height
    from announcements a
    left join announcement_images i on i.announcement_id = a.id
    where a.published and not a.is_important and ${NOT_OVER(sql)}
    order by i.id is null, a.starts_at
  `;
}

/** The one announcement marked important, for the homepage; null when there is none or it is over. */
export async function getImportantAnnouncement(): Promise<Announcement | null> {
  const sql = await db();
  const [announcement] = await sql<Announcement[]>`
    select a.*, i.id as image_id, i.width as image_width, i.height as image_height
    from announcements a
    left join announcement_images i on i.announcement_id = a.id
    where a.published and a.is_important and ${NOT_OVER(sql)}
  `;
  return announcement ?? null;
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
