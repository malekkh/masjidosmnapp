"use server";

import { redirect } from "next/navigation";
import { endSession, startSession, verifyCredentials } from "@/lib/auth";
import { allowAttempt } from "@/lib/rate-limit";

export type SignInState = { error?: string };

export async function signIn(_prevState: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!(await allowAttempt("signin", email))) {
    return { error: "محاولات كثيرة، يرجى المحاولة مجددًا بعد 15 دقيقة." };
  }

  const userId = await verifyCredentials(email, password);
  if (!userId) {
    return { error: "بيانات الدخول غير صحيحة." };
  }

  await startSession(userId);
  redirect("/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/dashboard/login");
}
