import { MOSQUE_TIME_ZONE, toDateTimeInput } from "@/lib/format";
import type { Announcement, Prayer, WeeklyLesson } from "@/lib/types";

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

/** Rough clock time of each prayer in Lebanon, only to order items within a day. */
export const APPROX_PRAYER_TIME: Record<Prayer, string> = {
  fajr: "05:30",
  dhuhr: "12:30",
  asr: "15:30",
  maghrib: "18:30",
  isha: "20:00",
};

const FRIDAY = 5;

/** "بعد صلاة المغرب"; on Fridays the noon prayer is "بعد صلاة الجمعة". */
export function prayerLabel(prayer: Prayer, dayOfWeek: number) {
  if (prayer === "dhuhr" && dayOfWeek === FRIDAY) return "بعد صلاة الجمعة";
  return PRAYERS.find(({ value }) => value === prayer)?.label ?? "";
}

/** "بعد صلاة المغرب" or "٦:٣٠ م". */
export function formatLessonTime({ after_prayer, start_time, day_of_week }: WeeklyLesson) {
  if (after_prayer) return prayerLabel(after_prayer, day_of_week);
  // Already a wall-clock time, so format it without any time zone shift.
  return new Intl.DateTimeFormat("ar-LB", { timeStyle: "short", timeZone: "UTC" }).format(new Date(`1970-01-01T${start_time}Z`));
}

/**
 * When an announcement takes place, in Lebanon's time zone: the full date, then the clock time,
 * "بعد صلاة ..." or nothing, depending on how the admin set its time.
 */
export function formatAnnouncementWhen({ starts_at, time_mode, after_prayer }: Pick<Announcement, "starts_at" | "time_mode" | "after_prayer">) {
  const date = new Date(starts_at);
  if (time_mode === "fixed") {
    return new Intl.DateTimeFormat("ar-LB", { dateStyle: "full", timeStyle: "short", timeZone: MOSQUE_TIME_ZONE }).format(date);
  }
  const day = new Intl.DateTimeFormat("ar-LB", { dateStyle: "full", timeZone: MOSQUE_TIME_ZONE }).format(date);
  if (time_mode !== "after_prayer" || !after_prayer) return day;
  const weekday = new Date(toDateTimeInput(starts_at).slice(0, 10)).getUTCDay();
  return `${day}، ${prayerLabel(after_prayer, weekday)}`;
}

/** Today's day of the week in Lebanon. */
export function currentWeekday() {
  return new Date(toDateTimeInput(new Date().toISOString()).slice(0, 10)).getUTCDay();
}
