"use client";

import { useActionState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { createLesson, deleteLesson, updateLesson } from "@/app/dashboard/(admin)/schedule/actions";
import SubmitButton from "@/components/SubmitButton";
import LessonFields from "@/components/schedule/LessonFields";
import { useActionForm } from "@/components/useActionForm";
import { formatLessonTime } from "@/lib/schedule";
import type { WeeklyLesson } from "@/lib/types";

export function CreateLessonForm() {
  const { state, pending, formProps } = useActionForm(createLesson);

  return (
    <form {...formProps} className="mt-8 rounded-2xl bg-white p-6">
      <h2 className="mb-5 text-xl font-black text-[var(--emerald-deep)]">إضافة درس أسبوعي</h2>
      <LessonFields key={state.savedAt ?? 0} />
      {state.error && <p className="mt-4 text-sm font-bold text-red-600">{state.error}</p>}
      {state.success && <p className="mt-4 text-sm font-bold text-[var(--emerald)]">تمت إضافة الدرس إلى الجدول.</p>}
      <SubmitButton
        pending={pending}
        pendingText="جارٍ الحفظ..."
        className="mt-5 rounded-xl bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        إضافة الدرس
      </SubmitButton>
    </form>
  );
}

export function EditLessonForm({ lesson }: { lesson: WeeklyLesson }) {
  const { state, pending, formProps } = useActionForm(updateLesson);
  const [deleteState, deleteFormAction] = useActionState(deleteLesson, {});

  return (
    <details className="group rounded-2xl bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-5 text-[var(--emerald-deep)] [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <strong className="block break-words">{lesson.title}</strong>
          <span className="text-sm text-[var(--muted)]">{formatLessonTime(lesson)}</span>
          {lesson.note && <span className="block break-words text-sm font-bold text-red-600">{lesson.note}</span>}
        </span>
        {!lesson.published && <span className="shrink-0 text-xs font-bold text-[var(--muted)]">متوقف مؤقتًا</span>}
        <ChevronDown size={18} className="shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-[var(--line)] p-6">
        <form {...formProps}>
          <input type="hidden" name="id" value={lesson.id} />
          <LessonFields lesson={lesson} />
          {state.error && <p className="mt-4 text-sm font-bold text-red-600">{state.error}</p>}
          {state.success && <p className="mt-4 text-sm font-bold text-[var(--emerald)]">تم تحديث الدرس بنجاح.</p>}
          <SubmitButton
            pending={pending}
            pendingText="جارٍ التحديث..."
            className="mt-5 rounded-xl border border-[var(--emerald)] px-5 py-3 text-sm font-bold text-[var(--emerald)] disabled:opacity-60"
          >
            تحديث الدرس
          </SubmitButton>
        </form>
        <form
          action={deleteFormAction}
          onSubmit={(event) => {
            if (!confirm(`حذف درس "${lesson.title}" من الجدول؟`)) event.preventDefault();
          }}
          className="mt-6 border-t border-[var(--line)] pt-4"
        >
          <input type="hidden" name="id" value={lesson.id} />
          <SubmitButton pendingText="..." className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50">
            <Trash2 size={16} /> حذف الدرس
          </SubmitButton>
          {deleteState.error && <p className="mt-2 text-sm font-bold text-red-600">{deleteState.error}</p>}
        </form>
      </div>
    </details>
  );
}
