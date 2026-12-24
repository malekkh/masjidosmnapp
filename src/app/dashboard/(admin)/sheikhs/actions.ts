"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { createUser, EmailTakenError, getProfileWithRole } from "@/lib/auth";

export type CreateSheikhState = {
  error?: string;
  success?: { email: string; password: string };
};

function generatePassword() {
  return randomBytes(9).toString("base64url");
}

export async function createSheikhAccount(
  _prevState: CreateSheikhState,
  formData: FormData
): Promise<CreateSheikhState> {
  const profile = await getProfileWithRole("admin");
  if (!profile) {
    return { error: "غير مصرح لك بتنفيذ هذا الإجراء." };
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const providedPassword = String(formData.get("password") ?? "").trim();

  if (!fullName || !email) {
    return { error: "الاسم والبريد الإلكتروني مطلوبان." };
  }
  if (providedPassword && providedPassword.length < 6) {
    return { error: "كلمة المرور يجب ألا تقل عن 6 أحرف." };
  }
  if (Buffer.byteLength(providedPassword, "utf8") > 72) {
    return { error: "كلمة المرور طويلة جدًا، استخدم كلمة أقصر." };
  }

  const password = providedPassword || generatePassword();

  try {
    await createUser({ email, password, fullName, role: "sheikh" });
  } catch (error) {
    if (error instanceof EmailTakenError) {
      return { error: "هذا البريد الإلكتروني مسجّل مسبقًا." };
    }
    return { error: "تعذّر إنشاء الحساب، تحقق من صحة البيانات." };
  }

  revalidatePath("/dashboard/sheikhs");
  return { success: { email, password } };
}
