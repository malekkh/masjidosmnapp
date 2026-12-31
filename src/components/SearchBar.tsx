import Form from "next/form";
import { ChevronDown, Search } from "lucide-react";
import type { MediaSection } from "@/lib/types";

type Props = {
  sections: MediaSection[];
  defaultQuery?: string;
  defaultSection?: string;
  /** See-through version for the dark hero. */
  glass?: boolean;
};

/** Site search: opens /search?q=...&section=... (works without JavaScript too). */
export default function SearchBar({ sections, defaultQuery, defaultSection = "", glass = false }: Props) {
  const field = glass
    ? "border-white/20 bg-white/10 text-white focus-within:border-white/60"
    : "border-[var(--line)] bg-[var(--tint-soft)] text-[var(--emerald-deep)] focus-within:border-[var(--emerald)]";

  return (
    <Form
      action="/search"
      role="search"
      className={`flex items-stretch gap-2 rounded-2xl border p-2 sm:gap-3 sm:p-3 ${
        glass ? "border-white/15 bg-black/25 shadow-2xl shadow-black/30 backdrop-blur-md" : "border-[var(--line)] bg-white shadow-sm"
      }`}
    >
      <button
        type="submit"
        aria-label="بحث"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--amber)] text-[var(--emerald-deep)] transition-opacity hover:opacity-90"
      >
        <Search size={20} />
      </button>
      <input
        type="search"
        name="q"
        required
        minLength={2}
        maxLength={100}
        defaultValue={defaultQuery}
        aria-label="ابحث في الموقع"
        placeholder="ابحث في الموقع"
        className={`min-w-0 flex-1 rounded-xl border px-3 text-base leading-8 outline-none transition-colors placeholder:text-sm placeholder:overflow-visible sm:placeholder:text-base [&::-webkit-search-cancel-button]:hidden focus:border-current sm:px-4 ${field} ${
          glass ? "placeholder:text-white/70" : "placeholder:text-[var(--muted)]"
        }`}
      />
      <span className={`relative flex w-28 shrink-0 items-center rounded-xl border transition-colors sm:w-44 ${field}`}>
        <select
          name="section"
          defaultValue={defaultSection}
          aria-label="القسم"
          className="h-full w-full cursor-pointer appearance-none truncate rounded-xl bg-transparent pe-7 ps-3 text-xs sm:text-sm font-bold outline-none [&>option]:bg-white [&>option]:text-[var(--emerald-deep)]"
        >
          <option value="">كل الأقسام</option>
          <option value="quran">القرآن الكريم</option>
          {sections.map((section) => (
            <option key={section.id} value={`media.${section.slug}`}>
              {section.name}
            </option>
          ))}
          <option value="rulings">أحكام العبادات</option>
          <option value="adhkar">الأذكار</option>
          <option value="asma">أسماء الله الحسنى</option>
          <option value="fadail">فضائل الأعمال</option>
          <option value="tanbihat">المحرّمات والمنهيّات</option>
          <option value="asila">أسئلة مهمّة</option>
          <option value="quiz">اختبر معلوماتك</option>
          <option value="announcements">الإعلانات والدروس</option>
          <option value="about">نبذة عن المسجد</option>
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute end-3" />
      </span>
    </Form>
  );
}
