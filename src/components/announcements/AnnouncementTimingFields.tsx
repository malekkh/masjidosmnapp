"use client";

import { useState } from "react";
import { toDateTimeInput } from "@/lib/format";
import { PRAYERS } from "@/lib/schedule";
import type { Announcement } from "@/lib/types";

const inputClass = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white p-3 font-normal outline-none";
const labelClass = "text-sm font-bold text-[var(--emerald-deep)]";

/** The day, then the time: a clock time, after one of the prayers, or none (date only). */
export default function AnnouncementTimingFields({ announcement }: { announcement?: Announcement }) {
  const current = announcement ? toDateTimeInput(announcement.starts_at) : "";
  const [timing, setTiming] = useState<string>(
    !announcement ? "fixed" : announcement.time_mode === "after_prayer" ? (announcement.after_prayer ?? "fixed") : announcement.time_mode,
  );

  return (
    <>
      <label className={labelClass}>
        التاريخ
        <input required type="date" name="startDate" defaultValue={current.slice(0, 10) || undefined} className={inputClass} />
      </label>
      <label className={labelClass}>
        الوقت
        <select name="timing" value={timing} onChange={(event) => setTiming(event.target.value)} className={inputClass}>
          <option value="fixed">ساعة محددة</option>
          {PRAYERS.map((prayer) => (
            <option key={prayer.value} value={prayer.value}>
              {prayer.label}
            </option>
          ))}
          <option value="none">بدون وقت (يظهر التاريخ فقط)</option>
        </select>
      </label>
      {timing === "fixed" ? (
        <label className={labelClass}>
          الساعة
          <input
            required
            type="time"
            name="startTime"
            defaultValue={announcement?.time_mode === "fixed" ? current.slice(11, 16) : undefined}
            className={inputClass}
          />
        </label>
      ) : (
        <p className="self-end pb-3 text-xs text-[var(--muted)]">
          {timing === "none" ? "لن يظهر أي وقت مع الإعلان." : "يظهر الموعد بعد الصلاة بدل الساعة."}
        </p>
      )}
    </>
  );
}
