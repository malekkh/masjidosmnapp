"use server";

import { revalidatePath } from "next/cache";
import { createUser, EmailTakenError, getProfileWithRole, normalizeEmail, passwordTooLong } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";
import type { FormActionState } from "@/components/useActionForm";

const ADMIN_ONLY = "هذا الإجراء متاح للمسؤول فقط.";
const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

export type CreateAdminState = FormActionState & { promoted?: boolean };

/**
 * Adds an admin. A new email gets a new account with the given password; an email that
 * already has a (non-admin) account is promoted and keeps its own password.
 */
export async function createAdmin(_prev: CreateAdminState, formData: FormData): Promise<CreateAdminState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };

  const fullName = text(formData, "fullName");
  if (fullName.length < 2 || fullName.length > 80) return { error: "يرجى إدخال الاسم (بين حرفين و80 حرفًا)." };

  const email = normalizeEmail(text(formData, "email"));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: "البريد الإلكتروني غير صالح." };

  // Passwords are not trimmed: spaces may be part of them.
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const [existing] = await sql<{ id: string; role: string }[]>`
    select u.id, p.role from users u join profiles p on p.id = u.id where u.email = ${email}
  `;
  if (existing?.role === "admin") return { error: "هذا البريد مسجّل لمسؤول بالفعل." };
  if (existing) {
    await sql`update profiles set role = 'admin', full_name = coalesce(nullif(${fullName}, ''), full_name) where id = ${existing.id}`;
    revalidatePath("/dashboard/admins");
    return { success: true, promoted: true, savedAt: Date.now() };
  }

  if (password.length < 8) return { error: "كلمة المرور يجب ألا تقل عن 8 أحرف." };
  if (passwordTooLong(password)) return { error: "كلمة المرور طويلة جدًا." };
  if (password !== confirm) return { error: "كلمتا المرور غير متطابقتين." };

  try {
    await createUser({ email, password, fullName, role: "admin" });
  } catch (error) {
    if (error instanceof EmailTakenError) return { error: "هذا البريد مسجّل بالفعل. حاول مرة أخرى." };
    return { error: `تعذّر إنشاء الحساب: ${error instanceof Error ? error.message : String(error)}` };
  }
  revalidatePath("/dashboard/admins");
  return { success: true, savedAt: Date.now() };
}

/** Takes admin rights away from another admin and signs them out. You can't remove yourself. */
export async function removeAdmin(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  const me = await getProfileWithRole("admin");
  if (!me) return { error: ADMIN_ONLY };

  const id = text(formData, "id");
  if (!isUuid(id)) return { error: "معرّف الحساب غير صالح." };
  if (id === me.id) return { error: "لا يمكنك إزالة صلاحياتك بنفسك." };

  try {
    const error = await sql.begin(async (tx) => {
      // Lock every admin row so two admins removing each other at once can't leave none.
      const admins = await tx<{ id: string }[]>`select id from profiles where role = 'admin' for update`;
      if (!admins.some((admin) => admin.id === me.id)) return ADMIN_ONLY;
      if (!admins.some((admin) => admin.id === id)) return "هذا الحساب ليس مسؤولًا.";
      if (admins.length < 2) return "يجب أن يبقى مسؤول واحد على الأقل.";
      await tx`update profiles set role = 'visitor' where id = ${id}`;
      await tx`delete from sessions where user_id = ${id}`;
      return null;
    });
    if (error) return { error };
  } catch (error) {
    return { error: `تعذّر إزالة الصلاحية: ${error instanceof Error ? error.message : String(error)}` };
  }
  revalidatePath("/dashboard/admins");
  return { success: true };
}
