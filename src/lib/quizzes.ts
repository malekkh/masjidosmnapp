import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";

export type QuizSummary = { id: string; title: string; description: string | null; question_count: number };

/** A question as visitors get it: without the right answers, which stay on the server until they submit. */
export type PublicQuestion = { id: string; text: string; options: string[]; multiple: boolean };

export type PublicQuiz = {
  id: string;
  title: string;
  description: string | null;
  published: boolean;
  updated_at: string;
  questions: PublicQuestion[];
};

export type AdminQuestion = {
  id: string;
  position: number;
  text: string;
  options: string[];
  correct: number[];
  explanation: string | null;
};

/** Published quizzes that have questions, newest first. */
export async function getQuizzes() {
  const sql = await db();
  return sql<QuizSummary[]>`
    select q.id, q.title, q.description, count(*)::int as question_count
    from quizzes q join quiz_questions i on i.quiz_id = q.id
    where q.published
    group by q.id order by q.created_at desc
  `;
}

/** A quiz with its questions, published or not: the caller decides who may see it. */
export const getQuiz = cache(async (id: string): Promise<PublicQuiz | null> => {
  const sql = await db();
  const [quiz] = await sql<Omit<PublicQuiz, "questions">[]>`
    select id, title, description, published, updated_at from quizzes where id = ${id}
  `;
  if (!quiz) return null;
  const questions = await sql<PublicQuestion[]>`
    select id, text, options, cardinality(correct) > 1 as multiple
    from quiz_questions where quiz_id = ${id} order by position
  `;
  return { ...quiz, questions: [...questions] };
});
