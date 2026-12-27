"use server";

import { revalidatePath } from "next/cache";
import type { Sql, TransactionSql } from "postgres";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";
import type { FormActionState } from "@/components/useActionForm";

const ADMIN_ONLY = "هذا الإجراء متاح للمسؤول فقط.";
const KINDS = ["quran", "sunnah", "text"] as const;

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

function revalidateDhikr() {
  revalidatePath("/dhikr", "layout");
  revalidatePath("/dashboard/dhikr");
}

function failed(what: string, error: unknown): FormActionState {
  return { error: `تعذّر ${what}: ${error instanceof Error ? error.message : String(error)}` };
}

/** Optional whole number in [min, max]; null when empty, undefined when invalid. */
function readNumber(value: string, min: number, max: number) {
  if (!value) return null;
  const digits = value.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  if (!/^\d+$/.test(digits)) return undefined;
  const number = Number(digits);
  return number >= min && number <= max ? number : undefined;
}

type Tx = TransactionSql | Sql;

/**
 * Renumbers a section 1..n in the given order of item ids (also moving items from another
 * section into it). Positions are made negative first so the unique (section, position)
 * index never sees two rows with the same number midway.
 */
async function renumber(tx: Tx, sectionId: string, ids: string[]) {
  await tx`update dhikr_items set position = -position where section_id = ${sectionId}`;
  if (ids.length === 0) return;
  await tx`
    update dhikr_items i set section_id = ${sectionId}, position = o.n
    from unnest(${ids}::uuid[]) with ordinality as o (id, n)
    where i.id = o.id
  `;
}

async function itemIds(tx: Tx, sectionId: string, except?: string) {
  const rows = await tx<{ id: string }[]>`
    select id from dhikr_items where section_id = ${sectionId} ${except ? tx`and id <> ${except}` : tx``}
    order by position
  `;
  return rows.map((row) => row.id);
}

/** Puts `id` at 1-based `position` (or last when null) in the list. */
function placeAt(ids: string[], id: string, position: number | null) {
  const index = position === null ? ids.length : Math.min(position - 1, ids.length);
  return [...ids.slice(0, index), id, ...ids.slice(index)];
}

// Collections

export async function updateCollection(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = text(formData, "id");
  if (!isUuid(id)) return { error: "معرّف الصفحة غير صالح." };
  const title = text(formData, "title");
  if (title.length < 2 || title.length > 100) return { error: "يرجى إدخال عنوان بين حرفين و100 حرف." };
  const description = text(formData, "description");
  if (description.length > 300) return { error: "الوصف أطول من 300 حرف." };

  try {
    const updated = await sql`
      update dhikr_collections set title = ${title}, description = ${description || null}, updated_at = now()
      where id = ${id} returning id
    `;
    if (updated.length === 0) return { error: "الصفحة غير موجودة." };
  } catch (error) {
    return failed("تحديث الصفحة", error);
  }
  revalidateDhikr();
  return { success: true };
}

// Sections

function readSection(formData: FormData) {
  const title = text(formData, "title");
  if (title.length > 120) return { error: "العنوان أطول من 120 حرفًا." };
  const sortOrder = readNumber(text(formData, "sortOrder"), 0, 9999);
  if (sortOrder === undefined) return { error: "الترتيب يجب أن يكون رقمًا بين 0 و9999." };
  return { title: title || null, sort_order: sortOrder };
}

export async function createDhikrSection(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const collectionId = text(formData, "collectionId");
  if (!isUuid(collectionId)) return { error: "معرّف الصفحة غير صالح." };
  const input = readSection(formData);
  if ("error" in input) return input;
  if (!input.title) return { error: "يرجى إدخال عنوان القسم." };

  try {
    await sql`
      insert into dhikr_sections (collection_id, title, sort_order)
      select ${collectionId}, ${input.title}, coalesce(${input.sort_order}, max(sort_order) + 1, 0)
      from dhikr_sections where collection_id = ${collectionId}
    `;
  } catch (error) {
    return failed("إضافة القسم", error);
  }
  revalidateDhikr();
  return { success: true, savedAt: Date.now() };
}

export async function updateDhikrSection(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = text(formData, "id");
  if (!isUuid(id)) return { error: "معرّف القسم غير صالح." };
  const input = readSection(formData);
  if ("error" in input) return input;

  try {
    const updated = await sql`
      update dhikr_sections set title = ${input.title}, sort_order = coalesce(${input.sort_order}, sort_order)
      where id = ${id} returning id
    `;
    if (updated.length === 0) return { error: "القسم غير موجود." };
  } catch (error) {
    return failed("تحديث القسم", error);
  }
  revalidateDhikr();
  return { success: true };
}

/** Deletes the section and every item in it. */
export async function deleteDhikrSection(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = text(formData, "id");
  if (!isUuid(id)) return { error: "معرّف القسم غير صالح." };

  try {
    await sql`delete from dhikr_sections where id = ${id}`;
  } catch (error) {
    return failed("حذف القسم", error);
  }
  revalidateDhikr();
  return { success: true };
}

// Items

function readItem(formData: FormData) {
  const sectionId = text(formData, "sectionId");
  if (!isUuid(sectionId)) return { error: "يرجى اختيار القسم." };

  const kind = text(formData, "kind");
  if (!(KINDS as readonly string[]).includes(kind)) return { error: "يرجى اختيار نوع النص." };

  const body = text(formData, "text");
  if (body.length < 2 || body.length > 10000) return { error: "يرجى إدخال النص (حتى 10000 حرف)." };

  const title = text(formData, "title");
  if (title.length > 200) return { error: "العنوان أطول من 200 حرف." };
  const reference = text(formData, "reference");
  if (reference.length > 300) return { error: "المرجع أطول من 300 حرف." };
  const note = text(formData, "note");
  if (note.length > 5000) return { error: "الفائدة أطول من 5000 حرف." };

  const repeat = readNumber(text(formData, "repeat"), 1, 1000);
  if (repeat === undefined) return { error: "عدد التكرار يجب أن يكون رقمًا بين 1 و1000." };
  const position = readNumber(text(formData, "position"), 1, 9999);
  if (position === undefined) return { error: "الرقم يجب أن يكون بين 1 و9999." };

  return {
    sectionId,
    position,
    fields: {
      kind,
      text: body,
      title: title || null,
      reference: reference || null,
      note: note || null,
      repeat_count: repeat,
    },
  };
}

export async function createDhikrItem(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const input = readItem(formData);
  if ("error" in input) return input;

  try {
    await sql.begin(async (tx) => {
      // Lock the section so two saves at once can't take the same number.
      const [section] = await tx`select id from dhikr_sections where id = ${input.sectionId} for update`;
      if (!section) throw new Error("القسم غير موجود.");
      const ids = await itemIds(tx, input.sectionId);
      const [created] = await tx<{ id: string }[]>`
        insert into dhikr_items ${tx({ ...input.fields, section_id: input.sectionId, position: 1_000_000 })} returning id
      `;
      await renumber(tx, input.sectionId, placeAt(ids, created.id, input.position));
    });
  } catch (error) {
    return failed("إضافة النص", error);
  }
  revalidateDhikr();
  return { success: true, savedAt: Date.now() };
}

export async function updateDhikrItem(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = text(formData, "id");
  if (!isUuid(id)) return { error: "معرّف النص غير صالح." };
  const input = readItem(formData);
  if ("error" in input) return input;

  try {
    const found = await sql.begin(async (tx) => {
      const [item] = await tx<{ section_id: string; position: number }[]>`
        select section_id, position from dhikr_items where id = ${id} for update
      `;
      if (!item) return false;
      await tx`select id from dhikr_sections where id in ${tx([item.section_id, input.sectionId])} order by id for update`;

      await tx`update dhikr_items set ${tx(input.fields)} where id = ${id}`;

      const moved = item.section_id !== input.sectionId;
      if (moved || (input.position !== null && input.position !== item.position)) {
        // Empty number when moving: put it last in the new section; keep it where it is otherwise.
        const position = input.position ?? (moved ? null : item.position);
        await renumber(tx, input.sectionId, placeAt(await itemIds(tx, input.sectionId, id), id, position));
        if (moved) await renumber(tx, item.section_id, await itemIds(tx, item.section_id, id));
      }
      return true;
    });
    if (!found) return { error: "النص غير موجود." };
  } catch (error) {
    return failed("تحديث النص", error);
  }
  revalidateDhikr();
  return { success: true };
}

export async function deleteDhikrItem(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const id = text(formData, "id");
  if (!isUuid(id)) return { error: "معرّف النص غير صالح." };

  try {
    await sql.begin(async (tx) => {
      const [item] = await tx<{ section_id: string }[]>`delete from dhikr_items where id = ${id} returning section_id`;
      // Close the gap so the numbers on the page stay 1, 2, 3…
      if (item) await renumber(tx, item.section_id, await itemIds(tx, item.section_id));
    });
  } catch (error) {
    return failed("حذف النص", error);
  }
  revalidateDhikr();
  return { success: true };
}
