"use client";

import { MEDIA_ICONS } from "@/components/media/MediaIcon";
import type { MediaSection } from "@/lib/types";

const inputClass = "mt-2 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none focus:border-[var(--emerald)]";
const labelClass = "text-sm font-bold text-[var(--emerald-deep)]";

export default function MediaSectionFields({ section }: { section?: MediaSection }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={labelClass}>
        اسم القسم
        <input required minLength={2} maxLength={60} name="name" placeholder="مثل: التفسير" defaultValue={section?.name} className={inputClass} />
      </label>

      {section ? (
        <label className={labelClass}>
          الترتيب <span className="font-normal text-[var(--muted)]">(الأصغر يظهر أولًا)</span>
          <input required type="number" min={0} max={9999} name="sortOrder" defaultValue={section.sort_order} className={inputClass} />
        </label>
      ) : (
        <label className={labelClass}>
          اسم الرابط بالإنجليزية <span className="font-normal text-[var(--muted)]">(اختياري، ولا يتغيّر لاحقًا)</span>
          <input name="slug" dir="ltr" maxLength={40} placeholder="tafsir" className={`${inputClass} text-left`} />
        </label>
      )}

      <label className={`${labelClass} sm:col-span-2`}>
        وصف مختصر <span className="font-normal text-[var(--muted)]">(اختياري)</span>
        <input name="description" maxLength={200} defaultValue={section?.description ?? ""} className={inputClass} />
      </label>

      <fieldset className="sm:col-span-2">
        <legend className={labelClass}>الأيقونة</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MEDIA_ICONS.map(({ name, label, icon: Icon }) => (
            <label
              key={name}
              title={label}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--line)] text-[var(--muted)] hover:bg-[var(--tint-soft)] has-checked:border-[var(--emerald)] has-checked:bg-[var(--emerald)] has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-[var(--amber)]"
            >
              <input
                type="radio"
                name="icon"
                value={name}
                aria-label={label}
                defaultChecked={name === (section?.icon ?? "BookOpen")}
                className="sr-only"
              />
              <Icon size={20} />
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
