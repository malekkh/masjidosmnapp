"use server";

import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";

export type QuestionResult = { right: boolean; correct: number[]; explanation: string | null };
export type QuizResult = { score: number; results: Record<string, QuestionResult> };

const NOT_FOUND = "هذا الاختبار لم يعد متاحًا.";

/**
 * Grades a visitor's answers and only then reveals the right ones. Public, so it trusts nothing it is sent.
 * `version` is the quiz's updated_at when the page was opened; `answers` holds the chosen options by question id.
 */
export async function gradeQuiz(quizId: string, version: string, answers: Record<string, number[]>): Promise<QuizResult | { error: string }> {
  if (typeof quizId !== "string" || !isUuid(quizId) || typeof answers !== "object" || answers === null) return { error: NOT_FOUND };

  try {
    // One statement, so the version and the questions always belong together.
    const rows = await sql<{ published: boolean; updated_at: string; id: string; correct: number[]; explanation: string | null }[]>`
      select q.published, q.updated_at, i.id, i.correct, i.explanation
      from quizzes q join quiz_questions i on i.quiz_id = q.id
      where q.id = ${quizId} order by i.position
    `;
    if (rows.length === 0 || (!rows[0].published && !(await getProfileWithRole("admin")))) return { error: NOT_FOUND };
    if (rows[0].updated_at !== version) return { error: "عُدّل هذا الاختبار بعد أن فتحته. حدّث الصفحة وأجب من جديد." };

    const results: Record<string, QuestionResult> = {};
    let score = 0;
    for (const { id, correct, explanation } of rows) {
      const given = Object.hasOwn(answers, id) && Array.isArray(answers[id]) ? new Set(answers[id]) : new Set<number>();
      const right = given.size === correct.length && correct.every((index) => given.has(index));
      if (right) score += 1;
      results[id] = { right, correct, explanation };
    }
    return { score, results };
  } catch (error) {
    console.error("grading a quiz failed:", error);
    return { error: "تعذّر إظهار النتيجة. حاول مرة أخرى." };
  }
}
