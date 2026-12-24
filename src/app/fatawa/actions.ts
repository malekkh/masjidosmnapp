"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUserId } from "@/lib/auth";
import { sql } from "@/lib/db";

export type SubmitQuestionState = { error?: string; success?: boolean };

export async function submitQuestion(_prevState: SubmitQuestionState, formData: FormData): Promise<SubmitQuestionState> {
  const question = String(formData.get("question") ?? "").trim();
  const category = String(formData.get("category") ?? "عام");
  const isAnonymous = formData.get("is_anonymous") === "on";

  if (question.length < 10) {
    return { error: "يرجى كتابة سؤال لا يقل عن 10 أحرف." };
  }

  const userId = await getCurrentUserId();

  try {
    await sql`
      insert into questions ${sql({
        question,
        category,
        is_anonymous: isAnonymous,
        user_id: userId && !isAnonymous ? userId : null,
      })}
    `;
  } catch {
    return { error: "تعذّر إرسال السؤال، يرجى المحاولة مرة أخرى." };
  }

  revalidatePath("/fatawa");
  return { success: true };
}
