"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { gradeQuiz, type QuestionResult, type QuizResult } from "@/app/quiz/actions";
import RichText from "@/components/RichText";
import Spinner from "@/components/Spinner";
import type { PublicQuestion } from "@/lib/quizzes";

type Props = { quizId: string; version: string; questions: PublicQuestion[] };

const number = (value: number) => value.toLocaleString("ar-LB");

/** The questions; after submitting, the score and the right answers, which only then come from the server. */
export default function QuizForm({ quizId, version, questions }: Props) {
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState("");
  const [showMissing, setShowMissing] = useState(false);
  const [pending, startTransition] = useTransition();
  const scoreRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const isAnswered = ({ id }: PublicQuestion) => (answers[id]?.length ?? 0) > 0;
  const answered = questions.filter(isAnswered).length;

  // Focus also scrolls to the score and has screen readers read it.
  useEffect(() => {
    if (result) scoreRef.current?.focus();
  }, [result]);

  function choose(question: PublicQuestion, index: number, checked: boolean) {
    setError("");
    setAnswers((current) => {
      const others = question.multiple ? (current[question.id] ?? []).filter((value) => value !== index) : [];
      return { ...current, [question.id]: checked ? [...others, index] : others };
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending || result) return;
    const missing = questions.find((question) => !isAnswered(question));
    if (missing) {
      setShowMissing(true);
      setError("أجب عن كل الأسئلة أولًا، ثم أرسل إجاباتك.");
      document.getElementById(`question-${missing.id}`)?.scrollIntoView({ block: "center" });
      return;
    }
    setError("");
    startTransition(async () => {
      try {
        const response = await gradeQuiz(quizId, version, answers);
        if ("error" in response) setError(response.error);
        else setResult(response);
      } catch {
        setError("تعذّر الاتصال بالموقع. تحقق من الإنترنت وحاول مرة أخرى.");
      }
    });
  }

  function restart() {
    setAnswers({});
    setResult(null);
    setShowMissing(false);
    formRef.current?.scrollIntoView();
  }

  return (
    <form ref={formRef} onSubmit={submit} className="scroll-mt-24">
      {result && (
        <div ref={scoreRef} tabIndex={-1} className="hero-pattern mb-8 scroll-mt-24 rounded-2xl border border-[var(--amber)] px-6 py-8 text-center text-white outline-none">
          <p className="text-sm font-bold text-[var(--amber)]">نتيجتك</p>
          <p className="mt-2 text-4xl font-black sm:text-5xl">
            {number(result.score)} من {number(questions.length)}
          </p>
          <p className="mt-3 text-base font-bold leading-8">{praise(result.score / questions.length)}</p>
          <RestartButton onClick={restart} className="mt-5 bg-white text-[var(--emerald-deep)]" />
        </div>
      )}

      <ol className="space-y-5">
        {questions.map((question, index) => (
          <Question
            key={question.id}
            question={question}
            number={index + 1}
            chosen={answers[question.id] ?? []}
            result={result?.results[question.id]}
            missing={showMissing && !isAnswered(question)}
            disabled={pending}
            onChoose={(option, checked) => choose(question, option, checked)}
          />
        ))}
      </ol>

      <div className="mt-8 text-center">
        {error && <p role="alert" className="mb-4 text-sm font-bold text-red-600">{error}</p>}
        {result ? (
          <RestartButton onClick={restart} className="border border-[var(--emerald)] bg-white text-[var(--emerald)]" />
        ) : (
          <>
            <p className="mb-3 text-sm text-[var(--muted)]">
              أجبت عن {number(answered)} من {number(questions.length)}
            </p>
            <button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className="inline-flex min-w-52 items-center justify-center gap-2 rounded-xl bg-[var(--emerald)] px-6 py-3.5 text-base font-bold text-white hover:bg-[var(--emerald-deep)] disabled:opacity-60"
            >
              {pending && <Spinner size={18} />}
              {pending ? "جارٍ التصحيح..." : "إرسال الإجابات"}
            </button>
          </>
        )}
      </div>
    </form>
  );
}

function praise(ratio: number) {
  if (ratio === 1) return "ممتاز! كل إجاباتك صحيحة، بارك الله فيك.";
  if (ratio >= 0.7) return "أحسنت، بارك الله فيك. راجع ما فاتك أدناه.";
  return "راجع الإجابات الصحيحة أدناه، ثم حاول مرة أخرى. نفع الله بك.";
}

function RestartButton({ onClick, className }: { onClick: () => void; className: string }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold ${className}`}>
      <RotateCcw size={16} /> أعد الاختبار
    </button>
  );
}

type QuestionProps = {
  question: PublicQuestion;
  number: number;
  chosen: number[];
  result?: QuestionResult;
  missing: boolean;
  disabled: boolean;
  onChoose: (option: number, checked: boolean) => void;
};

function Question({ question, number: position, chosen, result, missing, disabled, onChoose }: QuestionProps) {
  const border = missing ? "border-red-400" : result ? (result.right ? "border-emerald-500" : "border-red-300") : "border-[var(--line)]";
  return (
    <li id={`question-${question.id}`} className={`rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${border}`}>
      <fieldset disabled={disabled} className="min-w-0">
        <legend className="flex w-full items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-sm font-bold text-[var(--emerald)]">{number(position)}</span>
          <span className="min-w-0 flex-1 whitespace-pre-line break-words text-lg font-bold leading-9 text-[var(--emerald-deep)]">
            <RichText text={question.text} />
          </span>
        </legend>
        {question.multiple && <p className="mt-1 text-sm font-bold text-[var(--muted)]">اختر كل الإجابات الصحيحة</p>}
        <div className="mt-4 space-y-2.5">
          {question.options.map((option, index) => (
            <Option
              key={index}
              name={question.id}
              multiple={question.multiple}
              label={option}
              chosen={chosen.includes(index)}
              right={result && result.correct.includes(index)}
              onChange={(checked) => onChoose(index, checked)}
            />
          ))}
        </div>
      </fieldset>
      {missing && <p className="mt-3 text-sm font-bold text-red-600">لم تُجب عن هذا السؤال.</p>}
      {result?.explanation && (
        <div className="mt-4 rounded-xl bg-[var(--tint-soft)] px-4 py-3 text-sm leading-8 text-[var(--emerald-deep)] sm:text-base">
          <strong className="text-[var(--emerald)]">التوضيح: </strong>
          <span className="whitespace-pre-line break-words">
            <RichText text={result.explanation} />
          </span>
        </div>
      )}
    </li>
  );
}

type OptionProps = {
  name: string;
  multiple: boolean;
  label: string;
  chosen: boolean;
  /** Whether it is a right answer; undefined before the result. */
  right?: boolean;
  onChange: (checked: boolean) => void;
};

function Option({ name, multiple, label, chosen, right, onChange }: OptionProps) {
  const graded = right !== undefined;
  const look = !graded
    ? "cursor-pointer border-[var(--line)] hover:bg-[var(--tint-soft)] has-[:checked]:border-[var(--emerald)] has-[:checked]:bg-[var(--tint)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--emerald)]"
    : right
      ? "border-emerald-500 bg-emerald-50"
      : chosen
        ? "border-red-400 bg-red-50"
        : "border-[var(--line)] opacity-70";
  const note = right ? (chosen ? "إجابتك صحيحة" : "الإجابة الصحيحة") : "إجابتك";

  return (
    <label className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${look}`}>
      <input
        type={multiple ? "checkbox" : "radio"}
        name={name}
        checked={chosen}
        disabled={graded}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 shrink-0 accent-[var(--emerald)]"
      />
      <span className="min-w-0 flex-1 break-words text-base leading-8 text-[var(--emerald-deep)]">
        <RichText text={label} />
      </span>
      {graded && (right || chosen) && (
        <span className={`flex shrink-0 items-center gap-1 text-xs font-bold ${right ? "text-emerald-700" : "text-red-600"}`}>
          {right ? <Check size={16} /> : <X size={16} />} {note}
        </span>
      )}
    </label>
  );
}
