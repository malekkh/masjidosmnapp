"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { TransactionSql } from "postgres";
import type { FormActionState } from "@/components/useActionForm";
import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";

const ADMIN_ONLY = "هذا الإجراء متاح للمسؤول فقط.";
const QUIZ_NOT_FOUND = "الاختبار غير موجود. حدّث الصفحة وحاول مجددًا.";
const QUESTION_NOT_FOUND = "السؤال غير موجود. حدّث الصفحة وحاول مجددًا.";

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

function revalidateQuizzes() {
  revalidatePath("/quiz", "layout");
  revalidatePath("/dashboard/quizzes");
}

function failed(error: unknown): FormActionState {
  console.error("quiz action failed:", error);
  return { error: "تعذّر حفظ التغيير. حاول مرة أخرى." };
}

// Quizzes

function readQuiz(formData: FormData) {
  const title = text(formData, "title");
  if (title.length < 2 || title.length > 150) return { error: "يرجى إدخال عنوان بين حرفين و150 حرفًا." };
  const description = text(formData, "description");
  if (description.length > 500) return { error: "الوصف أطول من 500 حرف." };
  return { title, description: description || null, published: formData.get("published") === "on" };
}

/** Creates a hidden quiz and opens it, ready for its questions. */
export async function createQuiz(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };
  const input = readQuiz(formData);
  if ("error" in input) return input;

  let id: string;
  try {
    const [created] = await sql<{ id: string }[]>`
      insert into quizzes (title, description) values (${input.title}, ${input.description}) returning id
    `;
    id = created.id;
  } catch (error) {
    return failed(error);
  }
  revalidateQuizzes();
  redirect(`/dashboard/quizzes?quiz=${id}`);
}

export async function updateQuiz(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };
  const id = text(formData, "id");
  if (!isUuid(id)) return { error: QUIZ_NOT_FOUND };
  const input = readQuiz(formData);
  if ("error" in input) return input;

  try {
    // updated_at stays: it is the version of the questions, and a new title doesn't affect the grading.
    const { count } = await sql`
      update quizzes set title = ${input.title}, description = ${input.description}, published = ${input.published} where id = ${id}
    `;
    if (count === 0) return { error: QUIZ_NOT_FOUND };
  } catch (error) {
    return failed(error);
  }
  revalidateQuizzes();
  return { success: true };
}

/** Deletes the quiz and all its questions. */
export async function deleteQuiz(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };
  const id = text(formData, "id");
  if (!isUuid(id)) return { error: QUIZ_NOT_FOUND };

  try {
    await sql`delete from quizzes where id = ${id}`;
  } catch (error) {
    return failed(error);
  }
  revalidateQuizzes();
  redirect("/dashboard/quizzes");
}

// Questions

function readQuestion(formData: FormData) {
  const question = text(formData, "text");
  if (question.length < 2 || question.length > 1000) return { error: "يرجى إدخال نص السؤال (حتى 1000 حرف)." };

  // Empty option boxes are skipped, so the ticked numbers are counted again among the filled ones.
  const ticked = new Set(formData.getAll("correct").map(String));
  const options: string[] = [];
  const correct: number[] = [];
  for (const [index, value] of formData.getAll("option").entries()) {
    const option = String(value).trim();
    if (!option) {
      if (ticked.has(String(index))) return { error: "حدّدت خيارًا فارغًا كإجابة صحيحة. اكتب نصّه أو أزل العلامة عنه." };
      continue;
    }
    if (option.length > 300) return { error: "أحد الخيارات أطول من 300 حرف." };
    if (options.includes(option)) return { error: `الخيار «${option}» مكرّر.` };
    if (ticked.has(String(index))) correct.push(options.length);
    options.push(option);
  }
  if (options.length < 2 || options.length > 6) return { error: "يرجى إدخال خيارين على الأقل وستة على الأكثر." };
  if (correct.length === 0) return { error: "يرجى تحديد الإجابة الصحيحة." };

  const explanation = text(formData, "explanation");
  if (explanation.length > 2000) return { error: "التوضيح أطول من 2000 حرف." };

  const digits = text(formData, "position").replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  if (digits && !/^[1-9]\d{0,3}$/.test(digits)) return { error: "رقم السؤال يجب أن يكون بين 1 و9999." };

  return { question, options, correct, explanation: explanation || null, position: digits ? Number(digits) : null };
}

/** Locks the quiz and marks its questions as changed. False when it doesn't exist. */
async function touchQuiz(tx: TransactionSql, quizId: string) {
  const { count } = await tx`update quizzes set updated_at = clock_timestamp() where id = ${quizId}`;
  return count > 0;
}

/** Renumbers the quiz's questions 1..n, with `id` moved to the given place (null: last). */
async function arrange(tx: TransactionSql, quizId: string, moved?: { id: string; position: number | null }) {
  const rows = await tx<{ id: string }[]>`select id from quiz_questions where quiz_id = ${quizId} order by position`;
  const ids = rows.map((row) => row.id).filter((id) => id !== moved?.id);
  if (moved) ids.splice(moved.position === null ? ids.length : moved.position - 1, 0, moved.id);
  await tx`
    update quiz_questions q set position = o.n
    from unnest(${ids}::uuid[]) with ordinality as o (id, n)
    where q.id = o.id and q.position <> o.n
  `;
}

export async function createQuestion(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };
  const quizId = text(formData, "quizId");
  if (!isUuid(quizId)) return { error: QUIZ_NOT_FOUND };
  const input = readQuestion(formData);
  if ("error" in input) return input;

  try {
    const found = await sql.begin(async (tx) => {
      if (!(await touchQuiz(tx, quizId))) return false;
      const [created] = await tx<{ id: string }[]>`
        insert into quiz_questions (quiz_id, position, text, options, correct, explanation)
        values (${quizId}, 1000000, ${input.question}, ${input.options}::text[], ${input.correct}::smallint[], ${input.explanation})
        returning id
      `;
      await arrange(tx, quizId, { id: created.id, position: input.position });
      return true;
    });
    if (!found) return { error: QUIZ_NOT_FOUND };
  } catch (error) {
    return failed(error);
  }
  revalidateQuizzes();
  return { success: true, savedAt: Date.now() };
}

export async function updateQuestion(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };
  const id = text(formData, "id");
  if (!isUuid(id)) return { error: QUESTION_NOT_FOUND };
  const input = readQuestion(formData);
  if ("error" in input) return input;

  try {
    const found = await sql.begin(async (tx) => {
      const [question] = await tx<{ quiz_id: string }[]>`select quiz_id from quiz_questions where id = ${id}`;
      if (!question || !(await touchQuiz(tx, question.quiz_id))) return false;
      const { count } = await tx`
        update quiz_questions
        set text = ${input.question}, options = ${input.options}::text[], correct = ${input.correct}::smallint[], explanation = ${input.explanation}
        where id = ${id}
      `;
      if (count === 0) return false;
      if (input.position !== null) await arrange(tx, question.quiz_id, { id, position: input.position });
      return true;
    });
    if (!found) return { error: QUESTION_NOT_FOUND };
  } catch (error) {
    return failed(error);
  }
  revalidateQuizzes();
  return { success: true };
}

export async function deleteQuestion(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  if (!(await getProfileWithRole("admin"))) return { error: ADMIN_ONLY };
  const id = text(formData, "id");
  if (!isUuid(id)) return { error: QUESTION_NOT_FOUND };

  try {
    await sql.begin(async (tx) => {
      const [question] = await tx<{ quiz_id: string }[]>`select quiz_id from quiz_questions where id = ${id}`;
      if (!question || !(await touchQuiz(tx, question.quiz_id))) return;
      await tx`delete from quiz_questions where id = ${id}`;
      await arrange(tx, question.quiz_id); // close the gap
    });
  } catch (error) {
    return failed(error);
  }
  revalidateQuizzes();
  return { success: true };
}
