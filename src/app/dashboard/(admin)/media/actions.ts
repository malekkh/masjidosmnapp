"use server";

import { revalidatePath } from "next/cache";
import { isMediaIcon } from "@/components/media/MediaIcon";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { resolveVideoLink } from "@/lib/resolve-video-link";
import { isUuid } from "@/lib/uuid";
import type { VideoSource } from "@/lib/video";
import { parseDuration } from "@/lib/youtube";

export type MediaActionState = { error?: string; success?: boolean; savedAt?: number };

const ADMIN_ONLY = "هذا الإجراء متاح للمسؤول فقط.";

type MediaInput = VideoSource & {
  section_id: string;
  title: string;
  speaker: string | null;
  description: string | null;
  duration_seconds: number | null;
  recorded_at: string | null;
  published: boolean;
};

async function readMedia(formData: FormData): Promise<MediaInput | { error: string }> {
  const text = (name: string) => String(formData.get(name) ?? "").trim();

  const sectionId = text("sectionId");
  if (!isUuid(sectionId)) return { error: "يرجى اختيار القسم." };

  const title = text("title");
  if (title.length < 3 || title.length > 200) return { error: "يرجى إدخال عنوان بين 3 و200 حرف." };

  const duration = parseDuration(text("duration"));
  if (duration === undefined) return { error: "صيغة المدة غير صحيحة. اكتب الدقائق (مثل 45) أو الساعات والدقائق (مثل 1:05:30)." };

  // A date input gives "YYYY-MM-DD". Store it at noon UTC so it shows as the same day in any time zone.
  const recordedOn = text("recordedOn");
  if (recordedOn && !/^\d{4}-\d{2}-\d{2}$/.test(recordedOn)) return { error: "التاريخ غير صحيح." };

  // Last: a share link has to be looked up on its platform first.
  const video = await resolveVideoLink(text("videoUrl"));
  if (!video) return { error: "رابط الفيديو غير صالح. الصق رابط الفيديو كما يظهر في المتصفح أو من زر المشاركة." };

  return {
    ...video,
    section_id: sectionId,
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

  const input = await readMedia(formData);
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
  const input = await readMedia(formData);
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

// Sections

type SectionInput = { name: string; description: string | null; icon: string };

function readSection(formData: FormData): SectionInput | { error: string } {
  const text = (name: string) => String(formData.get(name) ?? "").trim();

  const name = text("name");
  if (name.length < 2 || name.length > 60) return { error: "يرجى إدخال اسم للقسم بين حرفين و60 حرفًا." };

  const description = text("description");
  if (description.length > 200) return { error: "الوصف أطول من 200 حرف." };

  const icon = text("icon");
  if (!isMediaIcon(icon)) return { error: "يرجى اختيار أيقونة." };

  return { name, description: description || null, icon };
}

function hasDbCode(error: unknown, code: string) {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

export async function createSection(_prev: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const input = readSection(formData);
  if ("error" in input) return input;

  // The slug is the public URL (/media/<slug>). Without one, use a short random name.
  const typedSlug = String(formData.get("slug") ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (typedSlug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(typedSlug)) {
    return { error: "اسم الرابط يقبل الحروف الإنجليزية والأرقام والشرطة (-) فقط." };
  }
  if (typedSlug.length > 40) return { error: "اسم الرابط أطول من 40 حرفًا." };
  const slug = typedSlug || `section-${crypto.randomUUID().slice(0, 8)}`;

  try {
    // New sections go last; the order can be changed when editing.
    await sql`
      insert into media_sections (slug, name, description, icon, sort_order)
      select ${slug}, ${input.name}, ${input.description}, ${input.icon}, coalesce(max(sort_order), 0) + 1
      from media_sections
    `;
  } catch (error) {
    if (hasDbCode(error, "23505")) return { error: "اسم الرابط مستخدم في قسم آخر. اختر اسمًا مختلفًا." };
    return { error: `تعذّر حفظ القسم: ${dbErrorMessage(error)}` };
  }

  revalidateMedia();
  return { success: true, savedAt: Date.now() };
}

export async function updateSection(_prev: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: "معرّف القسم غير صالح." };
  const input = readSection(formData);
  if ("error" in input) return input;

  const sortOrder = String(formData.get("sortOrder") ?? "").trim();
  if (!/^\d{1,4}$/.test(sortOrder)) return { error: "الترتيب يجب أن يكون رقمًا بين 0 و9999." };

  try {
    const updated = await sql`
      update media_sections set ${sql({ ...input, sort_order: Number(sortOrder) })} where id = ${id} returning id
    `;
    if (updated.length === 0) return { error: "القسم غير موجود." };
  } catch (error) {
    return { error: `تعذّر تحديث القسم: ${dbErrorMessage(error)}` };
  }

  revalidateMedia();
  return { success: true };
}

/** Only empty sections can be deleted: the foreign key on media_items restricts it. */
export async function deleteSection(_prev: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: "معرّف القسم غير صالح." };

  try {
    await sql`delete from media_sections where id = ${id}`;
  } catch (error) {
    if (hasDbCode(error, "23503") || hasDbCode(error, "23001")) return { error: "لا يمكن حذف قسم يحتوي على مواد. انقلها أو احذفها أولًا." };
    return { error: `تعذّر حذف القسم: ${dbErrorMessage(error)}` };
  }

  revalidateMedia();
  return { success: true };
}
