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

const LEVELS = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس"];

export type QuizLevel = QuizSummary & { level: number; levelName: string; difficulty: string | null };
export type QuizTopic = { name: string; levels: QuizLevel[] };

/**
 * Groups quizzes titled "الموضوع – المستوى الأول (سهل)" by topic, easiest level first. The title is all there is
 * to go by; quizzes titled any other way are returned in `others`.
 */
export function groupQuizzes(quizzes: readonly QuizSummary[]) {
  const topics = new Map<string, QuizTopic>();
  const others: QuizSummary[] = [];
  for (const quiz of quizzes) {
    const match = quiz.title.match(/^(.+?)\s*[-–—:]\s*المستوى\s+(\S+)\s*(?:\((.+)\))?$/);
    const level = match ? LEVELS.indexOf(match[2]) + 1 : 0;
    if (!match || level === 0) {
      others.push(quiz);
      continue;
    }
    const name = match[1].trim();
    const topic = topics.get(name) ?? { name, levels: [] };
    topic.levels.push({ ...quiz, level, levelName: `المستوى ${match[2]}`, difficulty: match[3]?.trim() ?? null });
    topics.set(name, topic);
  }
  for (const topic of topics.values()) topic.levels.sort((a, b) => a.level - b.level);
  return { topics: [...topics.values()], others };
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
