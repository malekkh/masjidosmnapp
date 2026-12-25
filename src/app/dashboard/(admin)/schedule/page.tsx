import { CalendarClock } from "lucide-react";
import { CreateLessonForm, EditLessonForm } from "@/components/schedule/LessonForms";
import { getProfileWithRole } from "@/lib/auth";
import { WEEKDAYS } from "@/lib/schedule";
import { getWeeklyLessons } from "@/lib/weekly-lessons";

export default async function AdminSchedulePage() {
  if (!(await getProfileWithRole("admin"))) {
    return (
      <p className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-center font-bold text-red-600">
        إدارة الجدول الأسبوعي متاحة للمسؤول فقط.
      </p>
    );
  }

  const lessons = await getWeeklyLessons({ includeHidden: true });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center gap-3">
        <CalendarClock className="text-[var(--emerald)]" size={32} />
        <div>
          <p className="text-sm font-bold text-[var(--emerald)]">إدارة المحتوى</p>
          <h1 className="text-3xl font-black text-[var(--emerald-deep)]">الجدول الأسبوعي للدروس</h1>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        أضف كل درس مرة واحدة، ويبقى ظاهرًا في صفحة الإعلانات كل أسبوع حتى توقفه أو تحذفه.
      </p>

      <CreateLessonForm />

      <div className="mt-8 space-y-6 pb-12">
        {lessons.length === 0 && (
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">
            لا توجد دروس في الجدول بعد.
          </p>
        )}
        {WEEKDAYS.map((day) => {
          const dayLessons = lessons.filter((lesson) => lesson.day_of_week === day.value);
          if (dayLessons.length === 0) return null;
          return (
            <section key={day.value}>
              <h2 className="mb-3 text-lg font-black text-[var(--emerald-deep)]">{day.label}</h2>
              <div className="space-y-3">
                {dayLessons.map((lesson) => (
                  <EditLessonForm key={lesson.id} lesson={lesson} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
