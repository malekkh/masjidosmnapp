import { AlertCircle, Clock, MapPin, UserRound } from "lucide-react";
import { currentWeekday, formatLessonTime, WEEKDAYS } from "@/lib/schedule";
import type { WeeklyLesson } from "@/lib/types";

/** The recurring schedule: one card per day that has lessons, with today highlighted. */
export default function WeeklySchedule({ lessons }: { lessons: WeeklyLesson[] }) {
  const today = currentWeekday();
  const days = WEEKDAYS.map((day) => ({ ...day, lessons: lessons.filter((lesson) => lesson.day_of_week === day.value) })).filter(
    (day) => day.lessons.length > 0,
  );

  return (
    <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {days.map((day) => {
        const isToday = day.value === today;
        return (
          <section
            key={day.value}
            className={`overflow-hidden rounded-2xl bg-white shadow-sm ${isToday ? "border-2 border-[var(--amber)]" : "border border-[var(--line)]"}`}
          >
            <h2 className="flex items-center justify-between bg-[var(--emerald)] px-5 py-3 text-lg font-bold text-white">
              {day.label}
              {isToday && <span className="rounded-full bg-[var(--amber)] px-3 py-1 text-xs text-[var(--emerald-deep)]">اليوم</span>}
            </h2>
            <ul className="divide-y divide-[var(--line)]">
              {day.lessons.map((lesson) => (
                <li key={lesson.id} className="px-5 py-4">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--emerald)]">
                    <Clock size={15} className="shrink-0" /> {formatLessonTime(lesson)}
                  </p>
                  <h3 className="mt-1 break-words font-bold leading-7 text-[var(--emerald-deep)]">{lesson.title}</h3>
                  {(lesson.speaker || lesson.location) && (
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--muted)]">
                      {lesson.speaker && (
                        <span className="flex items-center gap-1.5">
                          <UserRound size={15} className="shrink-0" /> {lesson.speaker}
                        </span>
                      )}
                      {lesson.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin size={15} className="shrink-0" /> {lesson.location}
                        </span>
                      )}
                    </div>
                  )}
                  {lesson.note && (
                    <p className="mt-2 flex items-start gap-1.5 break-words text-sm font-bold leading-6 text-red-600">
                      <AlertCircle size={15} className="mt-[5px] shrink-0" /> {lesson.note}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
