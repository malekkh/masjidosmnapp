"use client";

import { useState } from "react";
import { PRAYERS, WEEKDAYS } from "@/lib/schedule";
import type { WeeklyLesson } from "@/lib/types";

const inputClass = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white p-3 font-normal outline-none focus:border-[var(--emerald)]";
const labelClass = "text-sm font-bold text-[var(--emerald-deep)]";

export default function LessonFields({ lesson }: { lesson?: WeeklyLesson }) {
  const [timing, setTiming] = useState<string>(lesson ? (lesson.after_prayer ?? "fixed") : "maghrib");

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={`${labelClass} sm:col-span-2`}>
        عنوان الدرس
        <input required maxLength={150} name="title" placeholder="مثل: شرح صحيح مسلم" defaultValue={lesson?.title} className={inputClass} />
      </label>
      <label className={labelClass}>
        اليوم
        <select name="dayOfWeek" defaultValue={lesson?.day_of_week ?? WEEKDAYS[0].value} className={inputClass}>
          {WEEKDAYS.map((day) => (
            <option key={day.value} value={day.value}>
              {day.label}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        الموعد
        <select name="timing" value={timing} onChange={(event) => setTiming(event.target.value)} className={inputClass}>
          {PRAYERS.map((prayer) => (
            <option key={prayer.value} value={prayer.value}>
              {prayer.label}
            </option>
          ))}
          <option value="fixed">ساعة محددة</option>
        </select>
      </label>
      {timing === "fixed" && (
        <label className={`${labelClass} sm:col-span-2`}>
          الساعة
          <input required type="time" name="startTime" defaultValue={lesson?.start_time?.slice(0, 5)} className={inputClass} />
        </label>
      )}
      <label className={labelClass}>
        المتحدث <span className="font-normal text-[var(--muted)]">(اختياري)</span>
        <input name="speaker" maxLength={100} defaultValue={lesson?.speaker ?? ""} className={inputClass} />
      </label>
      <label className={labelClass}>
        المكان <span className="font-normal text-[var(--muted)]">(اختياري)</span>
        <input name="location" maxLength={100} defaultValue={lesson?.location ?? ""} className={inputClass} />
      </label>
      <label className={`${labelClass} sm:col-span-2`}>
        ملاحظة <span className="font-normal text-[var(--muted)]">(اختياري، تظهر باللون الأحمر في الجدول، مثل: متوقف هذا الأسبوع)</span>
        <input name="note" maxLength={200} defaultValue={lesson?.note ?? ""} className={inputClass} />
      </label>
      <label className="flex items-center gap-2 text-sm font-bold text-[var(--emerald-deep)] sm:col-span-2">
        <input type="checkbox" name="published" defaultChecked={lesson?.published ?? true} /> إظهار الدرس في الجدول
        <span className="font-normal text-[var(--muted)]">(ألغِه لإيقاف الدرس مؤقتًا دون حذفه)</span>
      </label>
    </div>
  );
}
