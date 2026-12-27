"use server";

import { revalidatePath } from "next/cache";
import type { TransactionSql } from "postgres";
import { processAnnouncementImage, type ProcessedImage } from "@/lib/announcement-image";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { parseDateTimeInput } from "@/lib/format";
import { APPROX_PRAYER_TIME, PRAYERS } from "@/lib/schedule";
import { isUuid } from "@/lib/uuid";

export type AnnouncementActionState = { error?: string; success?: boolean; savedAt?: number };

function readAnnouncement(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const speaker = String(formData.get("speaker") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;
  const day = String(formData.get("startDate") ?? "");
  const timing = String(formData.get("timing") ?? "");
  const startTime = String(formData.get("startTime") ?? "");
  const published = formData.get("published") === "on";
  const important = formData.get("important") === "on";

  // Only a clock time is shown as such; after a prayer or with no time, the time part of starts_at
  // just keeps the day's announcements in a sensible order.
  const prayer = PRAYERS.find(({ value }) => value === timing)?.value ?? null;
  const timeMode = prayer ? "after_prayer" : timing === "none" ? "none" : "fixed";
  const clock = prayer ? APPROX_PRAYER_TIME[prayer] : timeMode === "none" ? "00:00" : startTime;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) return null;
  const date = parseDateTimeInput(`${day}T${clock}`);

  if (!title || !date) return null;
  return {
    title,
    description,
    speaker,
    location,
    starts_at: date.toISOString(),
    time_mode: timeMode,
    after_prayer: prayer,
    published,
    is_important: important,
  };
}

/** Marking a draft would take the current important ad off the homepage and show nothing instead. */
const IMPORTANT_DRAFT = "الإعلان المهم يجب أن يكون منشورًا. انشر الإعلان أو ألغِ تمييزه كإعلان مهم.";

/** Only one announcement can be important: unmark the current one before marking another. */
async function clearImportant(tx: TransactionSql) {
  await tx`update announcements set is_important = false where is_important`;
}

/** The uploaded poster, or null when no file was chosen. */
async function readImage(formData: FormData) {
  const file = formData.get("image");
  return file instanceof File && file.size > 0 ? processAnnouncementImage(file) : null;
}

/** Saves the poster under a new id, replacing the announcement's current one. */
async function saveImage(tx: TransactionSql, announcementId: string, image: ProcessedImage) {
  await tx`delete from announcement_images where announcement_id = ${announcementId}`;
  await tx`
    insert into announcement_images (announcement_id, data, width, height)
    values (${announcementId}, ${image.data}, ${image.width}, ${image.height})
  `;
}

function revalidateAnnouncements() {
  revalidatePath("/");
  revalidatePath("/announcements", "layout");
  revalidatePath("/dashboard/announcements");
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
  if (!announcement) return { error: "يرجى إدخال العنوان والتاريخ والوقت بشكل صحيح." };
  if (announcement.is_important && !announcement.published) return { error: IMPORTANT_DRAFT };

  const image = await readImage(formData);
  if (image && "error" in image) return image;

  try {
    await sql.begin(async (tx) => {
      if (announcement.is_important) await clearImportant(tx);
      const [{ id }] = await tx<{ id: string }[]>`
        insert into announcements ${tx({ ...announcement, created_by: profile.id })} returning id
      `;
      if (image) await saveImage(tx, id, image);
    });
  } catch (error) {
    return { error: `تعذّر حفظ الإعلان: ${dbErrorMessage(error)}` };
  }

  revalidateAnnouncements();
  return { success: true, savedAt: Date.now() };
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
  if (announcement.is_important && !announcement.published) return { error: IMPORTANT_DRAFT };

  const image = await readImage(formData);
  if (image && "error" in image) return image;

  try {
    const found = await sql.begin(async (tx) => {
      const [existing] = await tx`select id from announcements where id = ${id}`;
      if (!existing) return false;
      if (announcement.is_important) await clearImportant(tx);
      const updated = await tx`update announcements set ${tx(announcement)} where id = ${id} returning id`;
      if (updated.length === 0) return false;
      if (image) await saveImage(tx, id, image);
      else if (formData.get("removeImage") === "on") await tx`delete from announcement_images where announcement_id = ${id}`;
      return true;
    });
    if (!found) return { error: "تعذّر تحديث الإعلان: الإعلان غير موجود." };
  } catch (error) {
    return { error: `تعذّر تحديث الإعلان: ${dbErrorMessage(error)}` };
  }

  revalidateAnnouncements();
  return { success: true, savedAt: Date.now() };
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

  revalidateAnnouncements();
  return { success: true, savedAt: Date.now() };
}
