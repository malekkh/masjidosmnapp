"use client";

import { createMedia, type MediaActionState } from "@/app/dashboard/(admin)/media/actions";
import SubmitButton from "@/components/SubmitButton";
import { useActionForm } from "@/components/useActionForm";
import MediaFields from "@/components/media/admin/MediaFields";
import type { MediaSection } from "@/lib/types";

const initialState: MediaActionState = {};

export default function CreateMediaForm({ sections, defaultSectionId }: { sections: MediaSection[]; defaultSectionId?: string }) {
  const { state, pending, formProps } = useActionForm(createMedia, initialState);

  return (
    <form {...formProps} className="mt-8 rounded-2xl bg-white p-6">
      <h2 className="mb-5 text-xl font-black text-[var(--emerald-deep)]">إضافة مادة مرئية</h2>
      {/* Keyed on the save time: after each successful save the fields remount empty. */}
      <MediaFields key={state.savedAt ?? 0} sections={sections} defaultSectionId={defaultSectionId} />
      {state.error && <p className="mt-4 text-sm font-bold text-red-600">{state.error}</p>}
      {state.success && <p className="mt-4 text-sm font-bold text-[var(--emerald)]">تم حفظ المادة بنجاح.</p>}
      <SubmitButton
        pending={pending}
        pendingText="جارٍ الحفظ..."
        className="mt-5 rounded-xl bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
      >
        حفظ المادة
      </SubmitButton>
    </form>
  );
}
