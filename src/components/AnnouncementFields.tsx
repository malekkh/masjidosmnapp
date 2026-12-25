import PosterField from "@/components/announcements/PosterField";
import { toDateTimeInput } from "@/lib/format";
import type { Announcement } from "@/lib/types";

export default function AnnouncementFields({ announcement }: { announcement?: Announcement }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-bold text-[var(--emerald-deep)]">
        العنوان
        <input
          required
          name="title"
          defaultValue={announcement?.title}
          className="mt-2 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none"
        />
      </label>
      <label className="text-sm font-bold text-[var(--emerald-deep)]">
        التاريخ والوقت
        <input
          required
          type="datetime-local"
          name="startsAt"
          defaultValue={announcement ? toDateTimeInput(announcement.starts_at) : undefined}
          className="mt-2 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none"
        />
      </label>
      <label className="text-sm font-bold text-[var(--emerald-deep)]">
        المتحدث
        <input
          name="speaker"
          defaultValue={announcement?.speaker ?? ""}
          className="mt-2 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none"
        />
      </label>
      <label className="text-sm font-bold text-[var(--emerald-deep)]">
        المكان
        <input
          name="location"
          defaultValue={announcement?.location ?? ""}
          className="mt-2 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none"
        />
      </label>
      <PosterField announcement={announcement} />
      <label className="text-sm font-bold text-[var(--emerald-deep)] sm:col-span-2">
        الوصف
        <textarea
          name="description"
          defaultValue={announcement?.description ?? ""}
          className="mt-2 h-40 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none"
        />
      </label>
      <label className="flex items-center gap-2 text-sm font-bold text-[var(--emerald-deep)] sm:col-span-2">
        <input type="checkbox" name="published" defaultChecked={announcement?.published ?? true} /> نشر الإعلان للعامة
      </label>
      <label className="flex items-start gap-2 text-sm font-bold text-[var(--emerald-deep)] sm:col-span-2">
        <input type="checkbox" name="important" defaultChecked={announcement?.is_important ?? false} className="mt-1" />
        <span>
          إعلان مهم
          <span className="block font-normal text-[var(--muted)]">
            يظهر في الصفحة الرئيسية بدلًا من صفحة الإعلانات، ويحل محل الإعلان المهم الحالي إن وُجد.
          </span>
        </span>
      </label>
    </div>
  );
}
