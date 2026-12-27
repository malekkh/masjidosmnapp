"use client";

import { useActionState } from "react";
import { ChevronDown, UserMinus, UserPlus } from "lucide-react";
import { createAdmin, removeAdmin, type CreateAdminState } from "@/app/dashboard/(admin)/admins/actions";
import SubmitButton from "@/components/SubmitButton";
import { useActionForm, type FormActionState } from "@/components/useActionForm";

const inputClass =
  "mt-1 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--emerald)]";
const labelClass = "block text-sm font-bold text-[var(--emerald-deep)]";

export function CreateAdminForm() {
  const { state, pending, formProps } = useActionForm(createAdmin, {} as CreateAdminState);
  const created = state as CreateAdminState;

  return (
    <details className="group rounded-2xl bg-white" open>
      <summary className="flex cursor-pointer list-none items-center gap-3 p-5 font-bold text-[var(--emerald-deep)] [&::-webkit-details-marker]:hidden">
        <UserPlus size={20} className="text-[var(--emerald)]" />
        <span className="flex-1">إضافة مسؤول</span>
        <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>
      <form key={state.savedAt ?? 0} {...formProps} className="grid gap-4 border-t border-[var(--line)] p-6 sm:grid-cols-2">
        <label className={labelClass}>
          الاسم
          <input name="fullName" required maxLength={80} autoComplete="off" className={inputClass} />
        </label>
        <label className={labelClass}>
          البريد الإلكتروني
          <input name="email" type="email" required maxLength={200} autoComplete="off" dir="ltr" className={`${inputClass} text-left`} />
        </label>
        <label className={labelClass}>
          كلمة المرور <span className="font-normal text-[var(--muted)]">(8 أحرف على الأقل)</span>
          <input name="password" type="password" minLength={8} autoComplete="new-password" dir="ltr" className={inputClass} />
        </label>
        <label className={labelClass}>
          تأكيد كلمة المرور
          <input name="confirm" type="password" autoComplete="new-password" dir="ltr" className={inputClass} />
        </label>
        <p className="text-xs leading-6 text-[var(--muted)] sm:col-span-2">
          سيدخل المسؤول الجديد من صفحة تسجيل الدخول بهذا البريد وكلمة المرور، فأرسلها له بطريقة آمنة. إذا كان البريد مسجّلًا لحساب سابق
          يُرقّى إلى مسؤول ويحتفظ بكلمة مروره.
        </p>
        <div className="sm:col-span-2">
          {state.error && <p className="mb-4 text-sm font-bold text-red-600">{state.error}</p>}
          {state.success && (
            <p className="mb-4 text-sm font-bold text-[var(--emerald)]">
              {created.promoted ? "تمت ترقية الحساب الموجود إلى مسؤول، وكلمة مروره لم تتغير." : "تمت إضافة المسؤول."}
            </p>
          )}
          <SubmitButton
            pending={pending}
            pendingText="جارٍ الحفظ..."
            className="rounded-xl bg-[var(--emerald)] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            إضافة المسؤول
          </SubmitButton>
        </div>
      </form>
    </details>
  );
}

export function RemoveAdminButton({ id, name }: { id: string; name: string }) {
  const [state, action] = useActionState(removeAdmin, {} as FormActionState);
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm(`إزالة صلاحيات المسؤول عن «${name}»؟ سيُسجَّل خروجه ولن يستطيع دخول لوحة التحكم.`)) event.preventDefault();
      }}
      className="flex flex-col items-end"
    >
      <input type="hidden" name="id" value={id} />
      <SubmitButton pendingText="..." className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50">
        <UserMinus size={16} /> إزالة الصلاحية
      </SubmitButton>
      {state.error && <p className="mt-1 text-xs font-bold text-red-600">{state.error}</p>}
    </form>
  );
}
