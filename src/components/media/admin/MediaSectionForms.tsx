"use client";

import { useActionState } from "react";
import { ChevronDown, FolderPlus, Pencil, Trash2 } from "lucide-react";
import {
  createSection,
  deleteSection,
  updateSection,
  type MediaActionState,
} from "@/app/dashboard/(admin)/media/actions";
import SubmitButton from "@/components/SubmitButton";
import { useActionForm } from "@/components/useActionForm";
import MediaSectionFields from "@/components/media/admin/MediaSectionFields";
import type { MediaSection } from "@/lib/types";

const initialState: MediaActionState = {};
const summaryClass =
  "flex cursor-pointer list-none items-center gap-3 p-5 font-bold text-[var(--emerald-deep)] [&::-webkit-details-marker]:hidden";

export function CreateSectionForm() {
  const { state, pending, formProps } = useActionForm(createSection, initialState);

  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <FolderPlus size={20} className="text-[var(--emerald)]" />
        <span className="flex-1">إضافة قسم جديد</span>
        <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <form {...formProps} className="border-t border-[var(--line)] p-6">
        <MediaSectionFields key={state.savedAt ?? 0} />
        {state.error && <p className="mt-4 text-sm font-bold text-red-600">{state.error}</p>}
        {state.success && <p className="mt-4 text-sm font-bold text-[var(--emerald)]">تمت إضافة القسم، ويمكنك الآن إضافة المواد إليه.</p>}
        <SubmitButton
          pending={pending}
          pendingText="جارٍ الحفظ..."
          className="mt-5 rounded-xl bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
        >
          حفظ القسم
        </SubmitButton>
      </form>
    </details>
  );
}

export function EditSectionForm({ section, itemCount }: { section: MediaSection; itemCount: number }) {
  const { state, pending, formProps } = useActionForm(updateSection, initialState);
  const [deleteState, deleteFormAction] = useActionState(deleteSection, initialState);

  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <Pencil size={18} className="text-[var(--emerald)]" />
        <span className="flex-1">تعديل قسم «{section.name}»</span>
        <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-[var(--line)] p-6">
        <form {...formProps}>
          <input type="hidden" name="id" value={section.id} />
          <MediaSectionFields section={section} />
          {state.error && <p className="mt-4 text-sm font-bold text-red-600">{state.error}</p>}
          {state.success && <p className="mt-4 text-sm font-bold text-[var(--emerald)]">تم تحديث القسم بنجاح.</p>}
          <SubmitButton
            pending={pending}
            pendingText="جارٍ التحديث..."
            className="mt-5 rounded-xl border border-[var(--emerald)] px-5 py-3 text-sm font-bold text-[var(--emerald)] disabled:opacity-60"
          >
            تحديث القسم
          </SubmitButton>
        </form>

        <div className="mt-6 border-t border-[var(--line)] pt-4">
          {itemCount > 0 ? (
            <p className="text-xs text-[var(--muted)]">لحذف القسم، انقل مواده إلى قسم آخر أو احذفها أولًا.</p>
          ) : (
            <form
              action={deleteFormAction}
              onSubmit={(event) => {
                if (!confirm(`حذف قسم "${section.name}"؟`)) event.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={section.id} />
              <SubmitButton pendingText="..." className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50">
                <Trash2 size={16} /> حذف القسم
              </SubmitButton>
            </form>
          )}
          {deleteState.error && <p className="mt-2 text-sm font-bold text-red-600">{deleteState.error}</p>}
        </div>
      </div>
    </details>
  );
}
