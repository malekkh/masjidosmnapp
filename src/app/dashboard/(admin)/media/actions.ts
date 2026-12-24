"use server";

import { revalidatePath } from "next/cache";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";
import { parseDuration, parseYouTubeId } from "@/lib/youtube";

export type MediaActionState = { error?: string; success?: boolean; savedAt?: number };

const ADMIN_ONLY = "هذا الإجراء متاح للمسؤول فقط.";

type MediaInput = {
  section_id: string;
  youtube_id: string;
  title: string;
  speaker: string | null;
  description: string | null;
  duration_seconds: number | null;
  recorded_at: string | null;
  published: boolean;
};

function readMedia(formData: FormData): MediaInput | { error: string } {
  const text = (name: string) => String(formData.get(name) ?? "").trim();

  const sectionId = text("sectionId");
  if (!isUuid(sectionId)) return { error: "يرجى اختيار القسم." };

  const youtubeId = parseYouTubeId(text("youtubeUrl"));
  if (!youtubeId) return { error: "رابط يوتيوب غير صالح. الصق رابط الفيديو كما يظهر في المتصفح أو من زر المشاركة." };

  const title = text("title");
  if (title.length < 3 || title.length > 200) return { error: "يرجى إدخال عنوان بين 3 و200 حرف." };

  const duration = parseDuration(text("duration"));
  if (duration === undefined) return { error: "صيغة المدة غير صحيحة. اكتب الدقائق (مثل 45) أو الساعات والدقائق (مثل 1:05:30)." };

  // A date input gives "YYYY-MM-DD". Store it at noon UTC so it shows as the same day in any time zone.
  const recordedOn = text("recordedOn");
  if (recordedOn && !/^\d{4}-\d{2}-\d{2}$/.test(recordedOn)) return { error: "التاريخ غير صحيح." };

  return {
    section_id: sectionId,
    youtube_id: youtubeId,
    title,
    speaker: text("speaker") || null,
    description: text("description") || null,
    duration_seconds: duration,
    recorded_at: recordedOn ? `${recordedOn}T12:00:00Z` : null,
    published: formData.get("published") === "on",
  };
}

function revalidateMedia() {
  revalidatePath("/");
  revalidatePath("/media", "layout");
  revalidatePath("/dashboard/media");
}

function dbErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export async function createMedia(_prev: MediaActionState, formData: FormData): Promise<MediaActionState> {
  const profile = await getProfileWithRole("admin");
  if (!profile) return { error: ADMIN_ONLY };

  const input = readMedia(formData);
  if ("error" in input) return input;

  try {
    await sql`insert into media_items ${sql({ ...input, created_by: profile.id })}`;
  } catch (error) {
    return { error: `تعذّر حفظ المادة: ${dbErrorMessage(error)}` };
  }

  revalidateMedia();
  return { success: true, savedAt: Date.now() };
}

export async function updateMedia(_prev: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: "معرّف المادة غير صالح." };
  const input = readMedia(formData);
  if ("error" in input) return input;

  try {
    const updated = await sql`
      update media_items set ${sql(input)}, updated_at = now() where id = ${id} returning id
    `;
    if (updated.length === 0) return { error: "المادة غير موجودة." };
  } catch (error) {
    return { error: `تعذّر تحديث المادة: ${dbErrorMessage(error)}` };
  }

  revalidateMedia();
  return { success: true };
}

export async function deleteMedia(_prev: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: "معرّف المادة غير صالح." };

  try {
    await sql`delete from media_items where id = ${id}`;
  } catch (error) {
    return { error: `تعذّر حذف المادة: ${dbErrorMessage(error)}` };
  }

  revalidateMedia();
  return { success: true };
}
