"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { BookMarked, ChevronLeft, Search } from "lucide-react";
import { LAST_READ, useSaved } from "@/components/quran/saved";
import { countAyahs, juzColor, toArabic, TYPE_LABEL } from "@/components/quran/shared";
import { normalizeArabic } from "@/lib/arabic";
import type { Surah } from "@/lib/quran";

type SurahCard = Surah & { juz: number };
type JuzCard = { number: number; parts: { number: number; name: string; from: number; to: number }[] };
type Tab = "all" | "makki" | "madani" | "juz";

const TABS: { value: Tab; label: string }[] = [
  { value: "all", label: "كل السور" },
  { value: "makki", label: "المكية" },
  { value: "madani", label: "المدنية" },
  { value: "juz", label: "الأجزاء" },
];

/** An eight-pointed star with the number inside, like the marks in a printed mushaf. */
function Star({ children }: { children: string }) {
  return (
    <span className="relative flex h-12 w-12 shrink-0 items-center justify-center" aria-hidden="true">
      <span className="absolute inset-1.5 rounded-md bg-[var(--juz)]" />
      <span className="absolute inset-1.5 rotate-45 rounded-md bg-[var(--juz)]" />
      <span className="relative text-sm font-bold text-white">{children}</span>
    </span>
  );
}

function ContinueReading({ surahs }: { surahs: SurahCard[] }) {
  const [surahNumber, ayah] = (useSaved(LAST_READ) ?? "").split(":").map(Number);
  const surah = surahs[surahNumber - 1];
  if (!surah || !(ayah >= 1 && ayah <= surah.ayahs)) return null;
  return (
    <Link
      href={`/quran/${surah.number}#ayah-${ayah}`}
      className="group mb-6 flex items-center gap-4 rounded-2xl border border-[var(--amber)] bg-gradient-to-l from-[#f3d48f] to-[var(--amber)] p-4 text-[var(--emerald-deep)] shadow-sm transition-shadow hover:shadow-md sm:p-5"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--emerald-deep)] text-[#f3d48f]">
        <BookMarked size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium">تابع القراءة</span>
        <strong className="mt-1 block text-lg">
          سورة {surah.name} · الآية {toArabic(ayah)}
        </strong>
      </span>
      <ChevronLeft size={20} className="shrink-0 transition-transform group-hover:-translate-x-1" />
    </Link>
  );
}

export default function QuranIndex({ surahs, juz }: { surahs: SurahCard[]; juz: JuzCard[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const words = normalizeArabic(query).replace(/سوره/g, " ").split(/\s+/).filter(Boolean);
  const digits = query.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).trim();
  const matches = (surah: Surah) => String(surah.number) === digits || words.every((word) => normalizeArabic(surah.name).includes(word));
  const shown = surahs.filter((surah) => (query.trim() ? matches(surah) : tab === "all" || surah.type === tab));

  return (
    <>
      <ContinueReading surahs={surahs} />

      <label className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 shadow-sm focus-within:border-[var(--emerald)]">
        <Search size={19} className="shrink-0 text-[var(--muted)]" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث باسم السورة أو رقمها"
          aria-label="ابحث باسم السورة أو رقمها"
          className="w-full min-w-0 bg-transparent py-3.5 outline-none"
        />
      </label>

      {!query.trim() && (
        <div role="group" aria-label="عرض" className="mt-5 grid grid-cols-4 gap-1 rounded-2xl border border-[var(--line)] bg-white p-1.5 sm:mx-auto sm:max-w-xl">
          {TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              aria-pressed={tab === value}
              className={`rounded-xl px-1 py-2.5 text-xs font-bold transition-colors sm:text-sm ${tab === value ? "bg-[var(--emerald)] text-white" : "text-[var(--muted)] hover:bg-[var(--tint)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {!query.trim() && tab === "juz" ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {juz.map(({ number, parts }) => (
            <section
              key={number}
              style={{ "--juz": juzColor(number) } as CSSProperties}
              className="overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--juz)_30%,white)] bg-white shadow-sm"
            >
              <h2 className="bg-[var(--juz)] px-5 py-3 text-lg font-bold text-white">الجزء {toArabic(number)}</h2>
              <ul className="flex flex-wrap gap-2 p-4">
                {parts.map((part) => (
                  <li key={part.number}>
                    <Link
                      href={`/quran/${part.number}${part.from > 1 ? `#ayah-${part.from}` : ""}`}
                      className="block rounded-xl bg-[color-mix(in_srgb,var(--juz)_9%,white)] px-3 py-2 text-sm font-bold text-[var(--juz)] transition-colors hover:bg-[var(--juz)] hover:text-white"
                    >
                      {part.name}{" "}
                      <span className="text-xs font-normal">
                        ({toArabic(part.from)}–{toArabic(part.to)})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : shown.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">لا توجد سورة بهذا الاسم أو الرقم.</p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((surah) => (
            <li key={surah.number}>
              <Link
                href={`/quran/${surah.number}`}
                style={{ "--juz": juzColor(surah.juz) } as CSSProperties}
                className="group flex items-center gap-4 rounded-2xl border border-r-4 border-[var(--line)] border-r-[var(--juz)] bg-gradient-to-l from-[color-mix(in_srgb,var(--juz)_8%,white)] to-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <Star>{toArabic(surah.number)}</Star>
                <span className="min-w-0 flex-1">
                  <strong className="block text-lg text-[var(--juz)]">{surah.name}</strong>
                  <span className="mt-1 block text-xs text-[var(--muted)]">
                    {TYPE_LABEL[surah.type]} · {countAyahs(surah.ayahs)} · الجزء {toArabic(surah.juz)}
                  </span>
                </span>
                <ChevronLeft size={18} className="shrink-0 text-[var(--muted)] transition-transform group-hover:-translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
