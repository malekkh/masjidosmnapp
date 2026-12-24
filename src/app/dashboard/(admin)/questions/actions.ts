"use server";

import { revalidatePath } from "next/cache";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";

// Previously enforced by the "Sheikhs can moderate questions" RLS policy.
const MODERATORS = ["admin", "sheikh"] as const;

export async function answerQuestion(formData: FormData) {
  const questionId = String(formData.get("questionId"));
  const answer = String(formData.get("answer") ?? "").trim();
  if (!answer || !isUuid(questionId)) return;

  const profile = await getProfileWithRole(...MODERATORS);
  if (!profile) return;

  await sql`
    update questions
    set answer = ${answer}, status = 'answered', answered_by = ${profile.id}, answered_at = now()
    where id = ${questionId}
  `;

  revalidatePath("/dashboard/questions");
  revalidatePath("/fatawa");
}

export async function rejectQuestion(formData: FormData) {
  const questionId = String(formData.get("questionId"));
  if (!isUuid(questionId)) return;

  const profile = await getProfileWithRole(...MODERATORS);
  if (!profile) return;

  await sql`update questions set status = 'rejected' where id = ${questionId}`;

  revalidatePath("/dashboard/questions");
}
