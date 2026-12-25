import { toDateTimeInput } from "@/lib/format";
import type { Prayer, WeeklyLesson } from "@/lib/types";

/** Days in display order; the values match JavaScript's getDay() and Postgres's dow. */
export const WEEKDAYS = [
  { value: 6, label: "السبت" },
  { value: 0, label: "الأحد" },
  { value: 1, label: "الاثنين" },
  { value: 2, label: "الثلاثاء" },
  { value: 3, label: "الأربعاء" },
  { value: 4, label: "الخميس" },
  { value: 5, label: "الجمعة" },
];

export const PRAYERS: { value: Prayer; label: string }[] = [
  { value: "fajr", label: "بعد صلاة الفجر" },
  { value: "dhuhr", label: "بعد صلاة الظهر" },
  { value: "asr", label: "بعد صلاة العصر" },
  { value: "maghrib", label: "بعد صلاة المغرب" },
  { value: "isha", label: "بعد صلاة العشاء" },
];

const FRIDAY = 5;

/** "بعد صلاة المغرب" or "٦:٣٠ م". */
export function formatLessonTime({ after_prayer, start_time, day_of_week }: WeeklyLesson) {
  if (after_prayer === "dhuhr" && day_of_week === FRIDAY) return "بعد صلاة الجمعة";
  if (after_prayer) return PRAYERS.find((prayer) => prayer.value === after_prayer)?.label ?? "";
  // Already a wall-clock time, so format it without any time zone shift.
  return new Intl.DateTimeFormat("ar-LB", { timeStyle: "short", timeZone: "UTC" }).format(new Date(`1970-01-01T${start_time}Z`));
}

/** Today's day of the week in Lebanon. */
export function currentWeekday() {
  return new Date(toDateTimeInput(new Date().toISOString()).slice(0, 10)).getUTCDay();
}
