"use server";

import { redirect } from "next/navigation";
import { createUser, EmailTakenError, endSession, startSession, verifyCredentials } from "@/lib/auth";
import { allowAttempt } from "@/lib/rate-limit";

export type AuthState = { error?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOO_MANY_ATTEMPTS = "محاولات كثيرة، يرجى المحاولة مجددًا بعد 15 دقيقة.";

export async function signUp(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !email) {
    return { error: "الاسم والبريد الإلكتروني مطلوبان." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { error: "تعذّر إنشاء الحساب، تحقق من صحة البيانات." };
  }
  if (password.length < 6) {
    return { error: "كلمة المرور يجب ألا تقل عن 6 أحرف." };
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    return { error: "كلمة المرور طويلة جدًا، استخدم كلمة أقصر." };
  }
  if (!(await allowAttempt("signup", email))) {
    return { error: TOO_MANY_ATTEMPTS };
  }

  let userId: string;
  try {
    userId = await createUser({ email, password, fullName });
  } catch (error) {
    if (error instanceof EmailTakenError) {
      return { error: "هذا البريد الإلكتروني مسجّل مسبقًا." };
    }
    return { error: "تعذّر إنشاء الحساب، تحقق من صحة البيانات." };
  }

  try {
    await startSession(userId);
  } catch {
    return { error: "تم إنشاء الحساب، لكن تعذّر تسجيل الدخول تلقائيًا. جرّب تسجيل الدخول يدويًا." };
  }

  redirect("/account");
}

export async function signInVisitor(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!(await allowAttempt("signin", email))) {
    return { error: TOO_MANY_ATTEMPTS };
  }

  const userId = await verifyCredentials(email, password);
  if (!userId) {
    return { error: "بيانات الدخول غير صحيحة." };
  }

  await startSession(userId);
  redirect("/account");
}

export async function signOutVisitor() {
  await endSession();
  redirect("/fatawa");
}
