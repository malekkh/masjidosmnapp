import Link from "next/link";
import { ExternalLink, ListChecks } from "lucide-react";
import { CreateQuestionForm, CreateQuizForm, EditQuizForm, QuestionForm, type AdminQuiz } from "@/components/quiz/QuizAdminForms";
import { getProfileWithRole } from "@/lib/auth";
import { db } from "@/lib/db";
import type { AdminQuestion } from "@/lib/quizzes";

type Props = { searchParams: Promise<{ quiz?: string | string[] }> };

export default async function AdminQuizzesPage({ searchParams }: Props) {
  if (!(await getProfileWithRole("admin"))) {
    return <p className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-center font-bold text-red-600">إدارة الاختبارات متاحة للمسؤول فقط.</p>;
  }

  const params = await searchParams;
  const sql = await db();
  const quizzes = await sql<(AdminQuiz & { count: number })[]>`
    select q.id, q.title, q.description, q.published, count(i.id)::int as count
    from quizzes q left join quiz_questions i on i.quiz_id = q.id
    group by q.id order by q.created_at desc
  `;
  const quiz = quizzes.find(({ id }) => id === params.quiz) ?? quizzes[0];
  const questions = quiz
    ? await sql<AdminQuestion[]>`
        select id, position, text, options, correct, explanation from quiz_questions where quiz_id = ${quiz.id} order by position
      `
    : [];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center gap-3">
        <ListChecks className="text-[var(--emerald)]" size={32} />
        <div>
          <p className="text-sm font-bold text-[var(--emerald)]">إدارة المحتوى</p>
          <h1 className="text-3xl font-black text-[var(--emerald-deep)]">اختبر معلوماتك</h1>
        </div>
      </div>
      <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
        أنشئ اختبارًا، ثم أضف أسئلته وحدّد الإجابة الصحيحة لكل سؤال، ثم انشره. تظهر الإجابات الصحيحة للزائر بعد أن يرسل إجاباته فقط.
      </p>

      <div className="mt-8">
        {/* Keyed so the form is empty again after it opens the quiz it created. */}
        <CreateQuizForm key={quiz?.id} />
      </div>

      {quizzes.length === 0 && (
        <p className="mt-6 rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">لا توجد اختبارات بعد.</p>
      )}

      {quiz && (
        <>
          <nav aria-label="الاختبارات" className="mt-8 flex flex-wrap gap-2">
            {quizzes.map((item) => (
              <Link
                key={item.id}
                href={`/dashboard/quizzes?quiz=${item.id}`}
                aria-current={item.id === quiz.id ? "page" : undefined}
                className={`rounded-xl px-4 py-2 text-sm font-bold ${item.id === quiz.id ? "bg-[var(--emerald)] text-white" : "bg-white text-[var(--muted)]"}`}
              >
                {item.title} ({item.count.toLocaleString("ar-LB")}){!item.published && " · مخفي"}
              </Link>
            ))}
          </nav>

          <div className="mt-6 space-y-3 pb-12">
            {quiz.count > 0 && (
              <Link
                href={`/quiz/${quiz.id}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--emerald)] hover:underline"
              >
                <ExternalLink size={15} /> {quiz.published ? "عرض الاختبار في الموقع" : "معاينة الاختبار قبل نشره"}
              </Link>
            )}
            {!quiz.published && (
              <p className="rounded-2xl bg-amber-50 px-5 py-4 text-sm font-bold leading-7 text-amber-800">
                هذا الاختبار مخفي عن الزوار. عندما تنتهي من إضافة الأسئلة، افتح «تعديل الاختبار» وفعّل «منشور».
              </p>
            )}
            {quiz.published && quiz.count === 0 && (
              <p className="rounded-2xl bg-amber-50 px-5 py-4 text-sm font-bold leading-7 text-amber-800">لن يظهر الاختبار في الموقع حتى تضيف إليه سؤالًا.</p>
            )}
            <EditQuizForm key={`edit-${quiz.id}`} quiz={quiz} questionCount={quiz.count} />
            <CreateQuestionForm key={`add-${quiz.id}`} quizId={quiz.id} />
            {questions.map((question) => (
              <QuestionForm key={`${question.id}-${question.position}`} question={question} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
