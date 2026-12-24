"use server";

import { revalidatePath } from "next/cache";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";

export type AnnouncementActionState = { error?: string; success?: boolean };

function readAnnouncement(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const speaker = String(formData.get("speaker") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;
  const startsAt = String(formData.get("startsAt") ?? "");
  const published = formData.get("published") === "on";
  const date = new Date(startsAt);

  if (!title || Number.isNaN(date.getTime())) return null;
  return {
    title,
    description,
    speaker,
    location,
    starts_at: date.toISOString(),
    published,
  };
}

function requireAdmin() {
  return getProfileWithRole("admin");
}

function dbErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export async function createAnnouncement(
  _prevState: AnnouncementActionState,
  formData: FormData,
): Promise<AnnouncementActionState> {
  const profile = await requireAdmin();
  if (!profile) return { error: "هذا الإجراء متاح للمسؤول فقط." };

  const announcement = readAnnouncement(formData);
  if (!announcement) return { error: "يرجى إدخال العنوان والتاريخ بشكل صحيح." };

  try {
    await sql`insert into announcements ${sql({ ...announcement, created_by: profile.id })}`;
  } catch (error) {
    return { error: `تعذّر حفظ الإعلان: ${dbErrorMessage(error)}` };
  }

  revalidatePath("/announcements");
  revalidatePath("/dashboard/announcements");
  return { success: true };
}

export async function updateAnnouncement(
  _prevState: AnnouncementActionState,
  formData: FormData,
): Promise<AnnouncementActionState> {
  const profile = await requireAdmin();
  if (!profile) return { error: "هذا الإجراء متاح للمسؤول فقط." };

  const announcement = readAnnouncement(formData);
  const id = String(formData.get("id") ?? "");
  if (!announcement || !isUuid(id)) return { error: "بيانات الإعلان غير مكتملة." };

  try {
    const updated = await sql`update announcements set ${sql(announcement)} where id = ${id} returning id`;
    if (updated.length === 0) return { error: "تعذّر تحديث الإعلان: الإعلان غير موجود." };
  } catch (error) {
    return { error: `تعذّر تحديث الإعلان: ${dbErrorMessage(error)}` };
  }

  revalidatePath("/announcements");
  revalidatePath("/dashboard/announcements");
  return { success: true };
}

export async function deleteAnnouncement(
  _prevState: AnnouncementActionState,
  formData: FormData,
): Promise<AnnouncementActionState> {
  const profile = await requireAdmin();
  if (!profile) return { error: "هذا الإجراء متاح للمسؤول فقط." };

  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: "معرّف الإعلان مطلوب." };

  try {
    await sql`delete from announcements where id = ${id}`;
  } catch (error) {
    return { error: `تعذّر حذف الإعلان: ${dbErrorMessage(error)}` };
  }

  revalidatePath("/announcements");
  revalidatePath("/dashboard/announcements");
  return { success: true };
}
