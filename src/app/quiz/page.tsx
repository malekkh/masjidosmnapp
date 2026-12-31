import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ChevronLeft, ListChecks, MoonStar, Scale, Sparkles, type LucideIcon } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getQuizzes, groupQuizzes } from "@/lib/quizzes";

export const metadata: Metadata = {
  title: "اختبر معلوماتك | مسجد عثمان بن عفان",
  description: "اختبارات قصيرة في العلوم الشرعية، تظهر نتيجتك والإجابات الصحيحة بعد الإرسال.",
};

/** Icons of the known topics; any other gets a book. */
const TOPIC_ICONS: Record<string, LucideIcon> = { "السيرة النبوية": MoonStar, "الفقه": Scale, "العقيدة": Sparkles };

/** Level colours, easiest first: green, amber, red. */
const LEVEL_COLORS = ["bg-emerald-100 text-emerald-800", "bg-amber-100 text-amber-800", "bg-red-100 text-red-800"];

export default async function QuizzesPage() {
  const quizzes = await getQuizzes();
  const { topics, others } = groupQuizzes(quizzes);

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
          <p className="mt-2 text-sm leading-7 text-[var(--muted)] sm:text-base">اختر الموضوع والمستوى وأجب عن الأسئلة، وستظهر نتيجتك والإجابات الصحيحة بعد الإرسال.</p>
        </header>

        {quizzes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">لا توجد اختبارات حاليًا، تابعنا قريبًا إن شاء الله.</p>
        ) : (
          <>
            {topics.length > 0 && (
              <div className="grid items-start gap-5 lg:grid-cols-3">
                {topics.map(({ name, levels }) => {
                  const Icon = TOPIC_ICONS[name] ?? BookOpen;
                  return (
                    <section key={name} className="overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-sm">
                      <h2 className="hero-pattern flex items-center gap-3 px-5 py-5 text-xl font-bold text-white">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--amber)] text-[var(--emerald-deep)]">
                          <Icon size={22} />
                        </span>
                        <span className="min-w-0 break-words">{name}</span>
                      </h2>
                      <ul className="grid gap-3 p-4">
                        {levels.map((quiz) => (
                          <li key={quiz.id}>
                            <Link
                              href={`/quiz/${quiz.id}`}
                              className="group flex items-center gap-3 rounded-2xl border border-[var(--line)] p-4 transition hover:border-[var(--emerald)] hover:shadow-md"
                            >
                              <span
                                aria-hidden="true"
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${LEVEL_COLORS[Math.min(quiz.level, LEVEL_COLORS.length) - 1]}`}
                              >
                                {quiz.level.toLocaleString("ar-LB")}
                              </span>
                              <span className="min-w-0 flex-1">
                                <strong className="block text-[var(--emerald-deep)] group-hover:text-[var(--emerald)]">{quiz.levelName}</strong>
                                <span className="mt-1 block text-xs text-[var(--muted)]">
                                  {quiz.difficulty && `${quiz.difficulty} · `}عدد الأسئلة: {quiz.question_count.toLocaleString("ar-LB")}
                                </span>
                              </span>
                              <ChevronLeft size={18} className="shrink-0 text-[var(--muted)] transition-transform group-hover:-translate-x-1" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            )}

            {others.length > 0 && (
              <section className={topics.length > 0 ? "mt-10" : ""}>
                {topics.length > 0 && <h2 className="mb-4 text-xl font-bold text-[var(--emerald-deep)]">اختبارات أخرى</h2>}
                <ul className="grid gap-4 md:grid-cols-2">
                  {others.map((quiz) => (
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
              </section>
            )}
          </>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
