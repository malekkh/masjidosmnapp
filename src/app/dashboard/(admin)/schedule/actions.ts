"use server";

import { revalidatePath } from "next/cache";
import type { FormActionState } from "@/components/useActionForm";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { PRAYERS, WEEKDAYS } from "@/lib/schedule";
import { isUuid } from "@/lib/uuid";

const NOT_ADMIN = "هذا الإجراء متاح للمسؤول فقط.";
const NOT_FOUND = "الدرس غير موجود. حدّث الصفحة وحاول مجددًا.";

function readLesson(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const title = text("title");
  const day = WEEKDAYS.find((weekday) => String(weekday.value) === text("dayOfWeek"));
  if (!title || title.length > 150 || !day) return { error: "يرجى إدخال عنوان الدرس (حتى 150 حرفًا) واليوم." };

  const timing = text("timing");
  const prayer = PRAYERS.find(({ value }) => value === timing);
  const startTime = text("startTime");
  if (!prayer && !(timing === "fixed" && /^([01]\d|2[0-3]):[0-5]\d$/.test(startTime))) {
    return { error: "يرجى اختيار موعد الدرس بشكل صحيح." };
  }

  return {
    lesson: {
      title,
      day_of_week: day.value,
      after_prayer: prayer?.value ?? null,
      start_time: prayer ? null : startTime,
      speaker: text("speaker").slice(0, 100) || null,
      location: text("location").slice(0, 100) || null,
      note: text("note").slice(0, 200) || null,
      published: formData.get("published") === "on",
    },
  };
}

function saved(): FormActionState {
  revalidatePath("/announcements");
  revalidatePath("/dashboard/schedule");
  return { success: true, savedAt: Date.now() };
}

function failed(error: unknown): FormActionState {
  console.error("weekly lesson action failed:", error);
  return { error: "تعذّر حفظ التغيير. حاول مرة أخرى." };
}

export async function createLesson(_prevState: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: NOT_ADMIN };
  const { lesson, error } = readLesson(formData);
  if (!lesson) return { error };

  try {
    await sql`insert into weekly_lessons ${sql(lesson)}`;
  } catch (error) {
    return failed(error);
  }
  return saved();
}

export async function updateLesson(_prevState: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: NOT_ADMIN };
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: NOT_FOUND };
  const { lesson, error } = readLesson(formData);
  if (!lesson) return { error };

  try {
    const { count } = await sql`update weekly_lessons set ${sql(lesson)} where id = ${id}`;
    if (count === 0) return { error: NOT_FOUND };
  } catch (error) {
    return failed(error);
  }
  return saved();
}

export async function deleteLesson(_prevState: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: NOT_ADMIN };
  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: NOT_FOUND };

  try {
    await sql`delete from weekly_lessons where id = ${id}`;
  } catch (error) {
    return failed(error);
  }
  return saved();
}
