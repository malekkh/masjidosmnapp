import "server-only";
import { ABOUT_CLOSING, ABOUT_PARAGRAPHS } from "@/lib/about";
import { getAdhkarCategories } from "@/lib/adhkar";
import { NOT_OVER } from "@/lib/announcements";
import { LETTERS_FROM, LETTERS_TO, MARKS, normalizeArabic } from "@/lib/arabic";
import { db } from "@/lib/db";
import { chapterSummary, chapterText, getChapters, type BookSlug } from "@/lib/books";
import type { Announcement, MediaItem, WeeklyLesson } from "@/lib/types";

/** Results shown per kind of content. */
export const SEARCH_LIMIT = 30;

/** The words to look for; a result has to contain all of them. Empty when the query is too short. */
export function searchWords(query: string) {
  const words = normalizeArabic(query.slice(0, 100)).split(/\s+/).filter(Boolean);
  return words.join("").length >= 2 ? words : [];
}

function contains(text: string, words: string[]) {
  const normalized = normalizeArabic(text);
  return words.every((word) => normalized.includes(word));
}

/** The first paragraph of the about page with a match (the opening one if the page title matches), or null. */
export function searchAbout(words: string[]) {
  if (contains("نبذة عن المسجد", words)) return ABOUT_PARAGRAPHS[0];
  return [...ABOUT_PARAGRAPHS, ABOUT_CLOSING].find((text) => contains(text, words)) ?? null;
}

/** Chapters of a text from content/; those with a match in the title come first. */
export function searchBook(book: BookSlug, words: string[]) {
  return getChapters(book)
    .filter((chapter) => contains(chapterText(chapter), words))
    .sort((a, b) => Number(contains(b.title, words)) - Number(contains(a.title, words)))
    .slice(0, SEARCH_LIMIT)
    .map((chapter) => ({ number: chapter.number, title: chapter.title, summary: chapterSummary(chapter) }));
}

type Sql = Awaited<ReturnType<typeof db>>;

/** SQL condition: the given text expression contains every word. */
function matches(sql: Sql, text: ReturnType<Sql>, words: string[]) {
  const patterns = words.map((word) => `%${word.replace(/[\\%_]/g, "\\$&")}%`);
  return sql`translate(regexp_replace(lower(${text}), ${MARKS}, '', 'g'), ${LETTERS_FROM}, ${LETTERS_TO}) like all(${patterns}::text[])`;
}

/** Published videos, in one section or in all of them. */
export async function searchMedia(words: string[], sectionId?: string) {
  const sql = await db();
  return sql<MediaItem[]>`
    select * from media_items
    where published and ${sectionId ? sql`section_id = ${sectionId}` : sql`true`}
      and ${matches(sql, sql`concat_ws(' ', title, speaker, description)`, words)}
    order by recorded_at desc nulls last, created_at desc
    limit ${SEARCH_LIMIT}
  `;
}

/** Verified rulings; those with a match in the title come first. */
export async function searchRulings(words: string[]) {
  const sql = await db();
  return sql<{ id: string; title: string; category_slug: string; category_name: string }[]>`
    select r.id, r.title, c.slug as category_slug, c.name as category_name
    from ibadah_rulings r join ibadah_categories c on c.id = r.category_id
    where r.verified and ${matches(sql, sql`concat_ws(' ', r.title, r.definition, r.question, r.answer)`, words)}
    order by (${matches(sql, sql`r.title`, words)}) desc, c.sort_order, r.sort_order
    limit ${SEARCH_LIMIT}
  `;
}

/** Announcements that are not over yet, including the important one. */
export async function searchAnnouncements(words: string[]) {
  const sql = await db();
  return sql<Pick<Announcement, "id" | "title" | "starts_at" | "time_mode" | "after_prayer">[]>`
    select a.id, a.title, a.starts_at, a.time_mode, a.after_prayer from announcements a
    where a.published and ${NOT_OVER(sql)}
      and ${matches(sql, sql`concat_ws(' ', a.title, a.speaker, a.location, a.description)`, words)}
    order by a.starts_at
    limit ${SEARCH_LIMIT}
  `;
}

export async function searchLessons(words: string[]) {
  const sql = await db();
  return sql<WeeklyLesson[]>`
    select * from weekly_lessons
    where published and ${matches(sql, sql`concat_ws(' ', title, speaker, location)`, words)}
    order by (day_of_week + 1) % 7
    limit ${SEARCH_LIMIT}
  `;
}

/** Published quizzes, by title and description only: the questions are for the quiz itself. */
export async function searchQuizzes(words: string[]) {
  const sql = await db();
  return sql<{ id: string; title: string; description: string | null }[]>`
    select q.id, q.title, q.description from quizzes q
    where q.published and exists (select from quiz_questions i where i.quiz_id = q.id)
      and ${matches(sql, sql`concat_ws(' ', 'اختبر معلوماتك', q.title, q.description)`, words)}
    order by q.created_at desc
    limit ${SEARCH_LIMIT}
  `;
}

/** Items of the adhkar and ruqyah collections stored in the database, with where they sit on their page. */
export async function searchDhikr(words: string[]) {
  const sql = await db();
  return sql<{ id: string; slug: string; collection: string; section_index: number; position: number; text: string }[]>`
    select i.id, c.slug, c.title as collection, i.position, i.text,
           (select count(*) from dhikr_sections p where p.collection_id = c.id and p.sort_order <= s.sort_order)::int as section_index
    from dhikr_items i
    join dhikr_sections s on s.id = i.section_id
    join dhikr_collections c on c.id = s.collection_id
    where c.published and ${matches(sql, sql`concat_ws(' ', c.title, i.title, i.text, i.reference)`, words)}
    order by c.sort_order, s.sort_order, i.position
    limit ${SEARCH_LIMIT}
  `;
}

/** Adhkar categories with a match in the title or in a single dhikr. They come from an outside service. */
export async function searchAdhkar(words: string[]) {
  const categories = await getAdhkarCategories();
  return categories
    .filter((category) => contains(category.title, words) || category.items.some((item) => contains(item.text, words)))
    .slice(0, SEARCH_LIMIT)
    .map(({ id, title }) => ({ id, title }));
}
