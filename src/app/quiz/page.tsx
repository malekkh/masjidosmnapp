import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ListChecks } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getQuizzes } from "@/lib/quizzes";

export const metadata: Metadata = {
  title: "اختبر معلوماتك | مسجد عثمان بن عفان",
  description: "اختبارات قصيرة في العلوم الشرعية، تظهر نتيجتك والإجابات الصحيحة بعد الإرسال.",
};

export default async function QuizzesPage() {
  const quizzes = await getQuizzes();

  return (
    <main className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-10">
        <Link href="/" className="text-sm font-bold text-[var(--emerald)]">
          ← العودة للرئيسية
        </Link>
        <header className="mb-8 mt-6 text-center">
          <ListChecks className="mx-auto text-[var(--emerald)]" size={40} />
          <h1 className="mt-4 text-3xl font-black text-[var(--emerald-deep)] sm:text-4xl">اختبر معلوماتك</h1>
          <p className="mt-2 text-sm leading-7 text-[var(--muted)] sm:text-base">اختر اختبارًا وأجب عن أسئلته، وستظهر نتيجتك والإجابات الصحيحة بعد الإرسال.</p>
        </header>

        {quizzes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">لا توجد اختبارات حاليًا، تابعنا قريبًا إن شاء الله.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {quizzes.map((quiz) => (
              <li key={quiz.id}>
                <Link
                  href={`/quiz/${quiz.id}`}
                  className="group flex h-full items-center gap-4 rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="min-w-0 flex-1">
                    <strong className="block break-words text-lg leading-8 text-[var(--emerald-deep)] group-hover:text-[var(--emerald)]">{quiz.title}</strong>
                    {quiz.description && <span className="mt-1 line-clamp-2 text-sm leading-7 text-[var(--muted)]">{quiz.description}</span>}
                    <span className="mt-2 block text-xs font-bold text-[var(--amber)]">عدد الأسئلة: {quiz.question_count.toLocaleString("ar-LB")}</span>
                  </span>
                  <ChevronLeft size={20} className="shrink-0 text-[var(--muted)] transition-transform group-hover:-translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
