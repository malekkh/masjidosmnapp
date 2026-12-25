import "server-only";
import { db } from "@/lib/db";
import type { WeeklyLesson } from "@/lib/types";

/** The weekly schedule, Saturday to Friday. Hidden lessons are only for the dashboard. */
export async function getWeeklyLessons({ includeHidden = false } = {}): Promise<WeeklyLesson[]> {
  const sql = await db();
  // Approximate prayer times, only to order the lessons within a day.
  return sql<WeeklyLesson[]>`
    select * from weekly_lessons
    where published or ${includeHidden}
    order by
      (day_of_week + 1) % 7,
      coalesce(start_time, case after_prayer
        when 'fajr' then time '05:30'
        when 'dhuhr' then time '12:30'
        when 'asr' then time '15:30'
        when 'maghrib' then time '18:30'
        else time '20:00'
      end),
      created_at
  `;
}
