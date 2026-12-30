import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QuizForm from "@/components/quiz/QuizForm";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getProfileWithRole } from "@/lib/auth";
import { amiriQuran } from "@/lib/fonts";
import { getQuiz } from "@/lib/quizzes";
import { isUuid } from "@/lib/uuid";

type Props = { params: Promise<{ id: string }> };

/** The quiz if this visitor may see it: admins can also preview hidden ones. */
async function findQuiz(id: string) {
  const quiz = isUuid(id) ? await getQuiz(id) : null;
  if (!quiz || quiz.questions.length === 0) return null;
  return quiz.published || (await getProfileWithRole("admin")) ? quiz : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quiz = await findQuiz((await params).id);
  if (!quiz) return {};
  return { title: `${quiz.title} | اختبر معلوماتك`, description: quiz.description ?? undefined };
}

export default async function QuizPage({ params }: Props) {
  const quiz = await findQuiz((await params).id);
  if (!quiz) notFound();

  return (
    <main className={`min-h-screen ${amiriQuran.variable}`}>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-10">
        <Link href="/quiz" className="text-sm font-bold text-[var(--emerald)]">
          ← كل الاختبارات
        </Link>
        {!quiz.published && <p className="mt-4 rounded-2xl bg-amber-50 px-5 py-3 text-sm font-bold text-amber-800">معاينة: هذا الاختبار مخفي عن الزوار.</p>}
        <header className="mb-8 mt-6 text-center">
          <h1 className="break-words text-2xl font-black leading-[1.6] text-[var(--emerald-deep)] sm:text-4xl sm:leading-[1.5]">{quiz.title}</h1>
          {quiz.description && <p className="mt-2 text-sm leading-7 text-[var(--muted)] sm:text-base">{quiz.description}</p>}
          <p className="mt-3 text-xs font-bold text-[var(--amber)]">عدد الأسئلة: {quiz.questions.length.toLocaleString("ar-LB")}</p>
        </header>
        <QuizForm key={quiz.updated_at} quizId={quiz.id} version={quiz.updated_at} questions={quiz.questions} />
      </div>
      <SiteFooter />
    </main>
  );
}
