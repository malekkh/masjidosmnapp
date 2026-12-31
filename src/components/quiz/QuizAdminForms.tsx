"use client";

import { useActionState } from "react";
import { ChevronDown, CirclePlus, FilePlus2, Pencil, Trash2 } from "lucide-react";
import {
  createQuestion,
  createQuiz,
  deleteQuestion,
  deleteQuiz,
  updateQuestion,
  updateQuiz,
} from "@/app/dashboard/(admin)/quizzes/actions";
import SubmitButton from "@/components/SubmitButton";
import { useActionForm, type FormActionState } from "@/components/useActionForm";
import type { AdminQuestion } from "@/lib/quizzes";

export type AdminQuiz = { id: string; title: string; description: string | null; published: boolean };

const initialState: FormActionState = {};
const MAX_OPTIONS = 6;

const summaryClass =
  "flex cursor-pointer list-none items-center gap-3 p-5 font-bold text-[var(--emerald-deep)] [&::-webkit-details-marker]:hidden";
const inputClass =
  "mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--emerald)]";
const labelClass = "block text-sm font-bold text-[var(--emerald-deep)]";
const saveClass = "mt-5 rounded-xl bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-white disabled:opacity-60";
const updateClass =
  "mt-5 rounded-xl border border-[var(--emerald)] px-5 py-3 text-sm font-bold text-[var(--emerald)] disabled:opacity-60";
const deleteClass = "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50";

function Messages({ state, success }: { state: FormActionState; success: string }) {
  if (state.error) return <p role="alert" className="mt-4 text-sm font-bold text-red-600">{state.error}</p>;
  if (state.success) return <p role="status" className="mt-4 text-sm font-bold text-[var(--emerald)]">{success}</p>;
  return null;
}

const chevron = <ChevronDown size={18} className="shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180" />;

// Quizzes

function QuizFields({ quiz }: { quiz?: AdminQuiz }) {
  return (
    <div className="grid gap-4">
      <label className={labelClass}>
        عنوان الاختبار
        <input name="title" required minLength={2} maxLength={150} defaultValue={quiz?.title} placeholder="مثال: الفقه – المستوى الأول (سهل)" className={inputClass} />
        <span className="mt-1 block text-xs font-normal leading-6 text-[var(--muted)]">
          ليظهر الاختبار داخل بطاقة موضوعه، اكتب العنوان هكذا: الموضوع – المستوى الأول (سهل)
        </span>
      </label>
      <label className={labelClass}>
        الوصف <span className="font-normal text-[var(--muted)]">(اختياري)</span>
        <input name="description" maxLength={500} defaultValue={quiz?.description ?? ""} className={inputClass} />
      </label>
    </div>
  );
}

export function CreateQuizForm() {
  const { state, pending, formProps } = useActionForm(createQuiz, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <CirclePlus size={20} className="text-[var(--emerald)]" />
        <span className="flex-1">إنشاء اختبار جديد</span>
        {chevron}
      </summary>
      <form {...formProps} className="border-t border-[var(--line)] p-6">
        <QuizFields />
        <Messages state={state} success="" />
        <SubmitButton pending={pending} pendingText="جارٍ الإنشاء..." className={saveClass}>
          إنشاء الاختبار وإضافة الأسئلة
        </SubmitButton>
      </form>
    </details>
  );
}

export function EditQuizForm({ quiz, questionCount }: { quiz: AdminQuiz; questionCount: number }) {
  const { state, pending, formProps } = useActionForm(updateQuiz, initialState);
  const [deleteState, deleteAction] = useActionState(deleteQuiz, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <Pencil size={18} className="text-[var(--emerald)]" />
        <span className="flex-1">تعديل الاختبار: النشر والعنوان والحذف</span>
        {chevron}
      </summary>
      <div className="border-t border-[var(--line)] p-6">
        <form {...formProps}>
          <input type="hidden" name="id" value={quiz.id} />
          <QuizFields quiz={quiz} />
          <label className="mt-4 flex w-fit items-center gap-2 text-sm font-bold text-[var(--emerald-deep)]">
            <input type="checkbox" name="published" defaultChecked={quiz.published} className="h-4 w-4 accent-[var(--emerald)]" />
            منشور (يظهر للزوار)
          </label>
          <Messages state={state} success="تم تحديث الاختبار." />
          <SubmitButton pending={pending} pendingText="جارٍ التحديث..." className={updateClass}>
            تحديث الاختبار
          </SubmitButton>
        </form>
        <form
          action={deleteAction}
          className="mt-6 border-t border-[var(--line)] pt-4"
          onSubmit={(event) => {
            if (!confirm(`حذف اختبار «${quiz.title}» مع كل أسئلته (${questionCount})؟ لا يمكن التراجع.`)) event.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={quiz.id} />
          <SubmitButton pendingText="..." className={deleteClass}>
            <Trash2 size={16} /> حذف الاختبار
          </SubmitButton>
          {deleteState.error && <p className="mt-2 text-sm font-bold text-red-600">{deleteState.error}</p>}
        </form>
      </div>
    </details>
  );
}

// Questions

function QuestionFields({ question }: { question?: AdminQuestion }) {
  return (
    <div className="grid gap-5">
      <label className={labelClass}>
        السؤال
        <textarea name="text" required rows={2} maxLength={1000} defaultValue={question?.text} className={`${inputClass} leading-8`} />
      </label>

      <fieldset>
        <legend className={labelClass}>
          الخيارات <span className="font-normal text-[var(--muted)]">(من 2 إلى {MAX_OPTIONS}، واترك الباقي فارغًا)</span>
        </legend>
        <p className="mt-1 text-xs leading-6 text-[var(--muted)]">ضع علامة ✓ بجانب الإجابة الصحيحة. يمكنك تحديد أكثر من إجابة.</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {Array.from({ length: MAX_OPTIONS }, (_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-xl border border-[var(--line)] px-3 focus-within:border-[var(--emerald)] has-[:checked]:border-[var(--emerald)] has-[:checked]:bg-[var(--tint)]"
            >
              <input
                type="checkbox"
                name="correct"
                value={index}
                defaultChecked={question?.correct.includes(index)}
                aria-label={`الخيار ${index + 1} إجابة صحيحة`}
                className="h-5 w-5 shrink-0 accent-[var(--emerald)]"
              />
              <input
                name="option"
                required={index < 2}
                maxLength={300}
                defaultValue={question?.options[index] ?? ""}
                aria-label={`الخيار ${index + 1}`}
                placeholder={`الخيار ${(index + 1).toLocaleString("ar-LB")}`}
                className="w-full min-w-0 bg-transparent py-2.5 text-sm outline-none"
              />
            </div>
          ))}
        </div>
      </fieldset>

      <label className={labelClass}>
        توضيح أو دليل <span className="font-normal text-[var(--muted)]">(اختياري، يظهر مع النتيجة. ضع الآيات بين ﴿ ﴾ لتظهر بخط المصحف)</span>
        <textarea name="explanation" rows={2} maxLength={2000} defaultValue={question?.explanation ?? ""} className={`${inputClass} leading-8`} />
      </label>
      <label className={`${labelClass} max-w-48`}>
        رقم السؤال {!question && <span className="font-normal text-[var(--muted)]">(فارغ: في الآخر)</span>}
        <input name="position" inputMode="numeric" defaultValue={question?.position ?? ""} className={inputClass} />
      </label>
    </div>
  );
}

export function CreateQuestionForm({ quizId }: { quizId: string }) {
  const { state, pending, formProps } = useActionForm(createQuestion, initialState);
  return (
    <details className="group rounded-2xl bg-white" open>
      <summary className={summaryClass}>
        <FilePlus2 size={20} className="text-[var(--emerald)]" />
        <span className="flex-1">إضافة سؤال</span>
        {chevron}
      </summary>
      <form {...formProps} className="border-t border-[var(--line)] p-6">
        <input type="hidden" name="quizId" value={quizId} />
        <QuestionFields key={state.savedAt ?? 0} />
        <Messages state={state} success="تمت إضافة السؤال." />
        <SubmitButton pending={pending} pendingText="جارٍ الحفظ..." className={saveClass}>
          حفظ السؤال
        </SubmitButton>
      </form>
    </details>
  );
}

export function QuestionForm({ question }: { question: AdminQuestion }) {
  const { state, pending, formProps } = useActionForm(updateQuestion, initialState);
  const [deleteState, deleteAction] = useActionState(deleteQuestion, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className="flex cursor-pointer list-none items-start gap-4 p-4 [&::-webkit-details-marker]:hidden">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-sm font-bold text-[var(--emerald)]">
          {question.position.toLocaleString("ar-LB")}
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-sm font-bold leading-7 text-[var(--emerald-deep)]">{question.text}</span>
          <span className="mt-0.5 line-clamp-1 text-xs leading-6 text-[var(--emerald)]">✓ {question.correct.map((index) => question.options[index]).join("، ")}</span>
        </span>
        <span className="mt-2">{chevron}</span>
      </summary>
      <div className="border-t border-[var(--line)] p-6">
        <form {...formProps}>
          <input type="hidden" name="id" value={question.id} />
          <QuestionFields question={question} />
          <Messages state={state} success="تم تحديث السؤال." />
          <SubmitButton pending={pending} pendingText="جارٍ التحديث..." className={updateClass}>
            تحديث السؤال
          </SubmitButton>
        </form>
        <form
          action={deleteAction}
          className="mt-6 border-t border-[var(--line)] pt-4"
          onSubmit={(event) => {
            if (!confirm(`حذف السؤال رقم ${question.position}؟`)) event.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={question.id} />
          <SubmitButton pendingText="..." className={deleteClass}>
            <Trash2 size={16} /> حذف السؤال
          </SubmitButton>
          {deleteState.error && <p className="mt-2 text-sm font-bold text-red-600">{deleteState.error}</p>}
        </form>
      </div>
    </details>
  );
}
