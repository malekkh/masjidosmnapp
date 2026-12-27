"use client";

import { useActionState } from "react";
import { ChevronDown, FilePlus2, FolderPlus, Pencil, Trash2 } from "lucide-react";
import {
  createDhikrItem,
  createDhikrSection,
  deleteDhikrItem,
  deleteDhikrSection,
  updateCollection,
  updateDhikrItem,
  updateDhikrSection,
} from "@/app/dashboard/(admin)/dhikr/actions";
import SubmitButton from "@/components/SubmitButton";
import { useActionForm, type FormActionState } from "@/components/useActionForm";

export type AdminDhikrItem = {
  id: string;
  section_id: string;
  position: number;
  kind: "quran" | "sunnah" | "text";
  title: string | null;
  text: string;
  reference: string | null;
  note: string | null;
  repeat_count: number | null;
};
export type AdminDhikrSection = { id: string; title: string | null; sort_order: number };

const initialState: FormActionState = {};
const KIND_LABELS = { quran: "آيات قرآنية", sunnah: "حديث أو دعاء نبوي", text: "نص عادي" } as const;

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
  if (state.error) return <p className="mt-4 text-sm font-bold text-red-600">{state.error}</p>;
  if (state.success) return <p className="mt-4 text-sm font-bold text-[var(--emerald)]">{success}</p>;
  return null;
}

function sectionLabel(section: AdminDhikrSection) {
  return section.title ?? "القسم الرئيسي";
}

// Collection

export function CollectionForm({ collection }: { collection: { id: string; title: string; description: string | null } }) {
  const { state, pending, formProps } = useActionForm(updateCollection, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <Pencil size={18} className="text-[var(--emerald)]" />
        <span className="flex-1">تعديل عنوان الصفحة ووصفها</span>
        <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <form {...formProps} className="grid gap-4 border-t border-[var(--line)] p-6">
        <input type="hidden" name="id" value={collection.id} />
        <label className={labelClass}>
          العنوان
          <input name="title" required maxLength={100} defaultValue={collection.title} className={inputClass} />
        </label>
        <label className={labelClass}>
          الوصف
          <input name="description" maxLength={300} defaultValue={collection.description ?? ""} className={inputClass} />
        </label>
        <Messages state={state} success="تم تحديث الصفحة." />
        <SubmitButton pending={pending} pendingText="جارٍ التحديث..." className={`${updateClass} mt-0 justify-self-start`}>
          تحديث الصفحة
        </SubmitButton>
      </form>
    </details>
  );
}

// Sections

export function CreateSectionForm({ collectionId }: { collectionId: string }) {
  const { state, pending, formProps } = useActionForm(createDhikrSection, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <FolderPlus size={20} className="text-[var(--emerald)]" />
        <span className="flex-1">إضافة قسم جديد</span>
        <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <form key={state.savedAt ?? 0} {...formProps} className="grid gap-4 border-t border-[var(--line)] p-6 sm:grid-cols-[1fr_10rem]">
        <input type="hidden" name="collectionId" value={collectionId} />
        <label className={labelClass}>
          عنوان القسم
          <input name="title" required maxLength={120} className={inputClass} />
        </label>
        <label className={labelClass}>
          الترتيب <span className="font-normal text-[var(--muted)]">(اختياري)</span>
          <input name="sortOrder" inputMode="numeric" placeholder="الأخير" className={inputClass} />
        </label>
        <div className="sm:col-span-2">
          <Messages state={state} success="تمت إضافة القسم." />
          <SubmitButton pending={pending} pendingText="جارٍ الحفظ..." className={saveClass}>
            حفظ القسم
          </SubmitButton>
        </div>
      </form>
    </details>
  );
}

export function EditSectionForm({ section, itemCount }: { section: AdminDhikrSection; itemCount: number }) {
  const { state, pending, formProps } = useActionForm(updateDhikrSection, initialState);
  const [deleteState, deleteAction] = useActionState(deleteDhikrSection, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <Pencil size={18} className="text-[var(--emerald)]" />
        <span className="flex-1">تعديل قسم «{sectionLabel(section)}» أو حذفه</span>
        <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-[var(--line)] p-6">
        <form {...formProps} className="grid gap-4 sm:grid-cols-[1fr_10rem]">
          <input type="hidden" name="id" value={section.id} />
          <label className={labelClass}>
            عنوان القسم <span className="font-normal text-[var(--muted)]">(فارغ: بلا عنوان)</span>
            <input name="title" maxLength={120} defaultValue={section.title ?? ""} className={inputClass} />
          </label>
          <label className={labelClass}>
            الترتيب
            <input name="sortOrder" inputMode="numeric" required defaultValue={section.sort_order} className={inputClass} />
          </label>
          <div className="sm:col-span-2">
            <Messages state={state} success="تم تحديث القسم." />
            <SubmitButton pending={pending} pendingText="جارٍ التحديث..." className={updateClass}>
              تحديث القسم
            </SubmitButton>
          </div>
        </form>
        <form
          action={deleteAction}
          className="mt-6 border-t border-[var(--line)] pt-4"
          onSubmit={(event) => {
            const message = itemCount
              ? `حذف قسم «${sectionLabel(section)}» مع كل نصوصه (${itemCount})؟ لا يمكن التراجع.`
              : `حذف قسم «${sectionLabel(section)}»؟`;
            if (!confirm(message)) event.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={section.id} />
          <SubmitButton pendingText="..." className={deleteClass}>
            <Trash2 size={16} /> حذف القسم{itemCount ? ` ونصوصه (${itemCount.toLocaleString("ar-LB")})` : ""}
          </SubmitButton>
          {deleteState.error && <p className="mt-2 text-sm font-bold text-red-600">{deleteState.error}</p>}
        </form>
      </div>
    </details>
  );
}

// Items

function ItemFields({ item, sections, sectionId }: { item?: AdminDhikrItem; sections: AdminDhikrSection[]; sectionId: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={labelClass}>
        القسم
        <select name="sectionId" defaultValue={item?.section_id ?? sectionId} className={inputClass}>
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {sectionLabel(section)}
            </option>
          ))}
        </select>
      </label>
      <label className={labelClass}>
        النوع
        <select name="kind" defaultValue={item?.kind ?? "sunnah"} className={inputClass}>
          {Object.entries(KIND_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={`${labelClass} sm:col-span-2`}>
        النص
        <textarea name="text" required rows={5} maxLength={10000} defaultValue={item?.text} className={`${inputClass} leading-8`} />
      </label>
      <label className={labelClass}>
        العنوان <span className="font-normal text-[var(--muted)]">(اختياري)</span>
        <input name="title" maxLength={200} defaultValue={item?.title ?? ""} className={inputClass} />
      </label>
      <label className={labelClass}>
        المرجع <span className="font-normal text-[var(--muted)]">(السورة والآية أو مصدر الحديث)</span>
        <input name="reference" maxLength={300} defaultValue={item?.reference ?? ""} className={inputClass} />
      </label>
      <label className={`${labelClass} sm:col-span-2`}>
        فائدة <span className="font-normal text-[var(--muted)]">(اختياري، تظهر تحت النص)</span>
        <textarea name="note" rows={2} maxLength={5000} defaultValue={item?.note ?? ""} className={inputClass} />
      </label>
      <label className={labelClass}>
        الرقم في القسم <span className="font-normal text-[var(--muted)]">{item ? "" : "(فارغ: في الآخر)"}</span>
        <input name="position" inputMode="numeric" defaultValue={item?.position ?? ""} className={inputClass} />
      </label>
      <label className={labelClass}>
        عدد التكرار <span className="font-normal text-[var(--muted)]">(اختياري)</span>
        <input name="repeat" inputMode="numeric" defaultValue={item?.repeat_count ?? ""} className={inputClass} />
      </label>
    </div>
  );
}

export function CreateItemForm({ sections, sectionId }: { sections: AdminDhikrSection[]; sectionId: string }) {
  const { state, pending, formProps } = useActionForm(createDhikrItem, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className={summaryClass}>
        <FilePlus2 size={20} className="text-[var(--emerald)]" />
        <span className="flex-1">إضافة نص جديد</span>
        <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <form {...formProps} className="border-t border-[var(--line)] p-6">
        <ItemFields key={state.savedAt ?? 0} sections={sections} sectionId={sectionId} />
        <Messages state={state} success="تمت إضافة النص." />
        <SubmitButton pending={pending} pendingText="جارٍ الحفظ..." className={saveClass}>
          حفظ النص
        </SubmitButton>
      </form>
    </details>
  );
}

export function ItemForm({ item, sections }: { item: AdminDhikrItem; sections: AdminDhikrSection[] }) {
  const { state, pending, formProps } = useActionForm(updateDhikrItem, initialState);
  const [deleteState, deleteAction] = useActionState(deleteDhikrItem, initialState);
  return (
    <details className="group rounded-2xl bg-white">
      <summary className="flex cursor-pointer list-none items-start gap-4 p-4 [&::-webkit-details-marker]:hidden">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-sm font-bold text-[var(--emerald)]">
          {item.position.toLocaleString("ar-LB")}
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-xs font-bold text-[var(--muted)]">
            {KIND_LABELS[item.kind]}
            {item.reference && ` · ${item.reference}`}
          </span>
          <span className="mt-1 line-clamp-2 block text-sm leading-7 text-[var(--emerald-deep)]">
            {item.title && <strong className="text-[var(--amber)]">{item.title}: </strong>}
            {item.text}
          </span>
        </span>
        <ChevronDown size={18} className="mt-2 shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-[var(--line)] p-6">
        <form {...formProps}>
          <input type="hidden" name="id" value={item.id} />
          <ItemFields item={item} sections={sections} sectionId={item.section_id} />
          <Messages state={state} success="تم تحديث النص." />
          <SubmitButton pending={pending} pendingText="جارٍ التحديث..." className={updateClass}>
            تحديث النص
          </SubmitButton>
        </form>
        <form
          action={deleteAction}
          className="mt-6 border-t border-[var(--line)] pt-4"
          onSubmit={(event) => {
            if (!confirm(`حذف النص رقم ${item.position}؟`)) event.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={item.id} />
          <SubmitButton pendingText="..." className={deleteClass}>
            <Trash2 size={16} /> حذف النص
          </SubmitButton>
          {deleteState.error && <p className="mt-2 text-sm font-bold text-red-600">{deleteState.error}</p>}
        </form>
      </div>
    </details>
  );
}
