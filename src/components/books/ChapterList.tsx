"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Search } from "lucide-react";
import { normalizeArabic } from "@/lib/arabic";

type Entry = { number: number; title: string; summary: string };

type Props = { base: string; label: string; hint: string; chapters: Entry[] };

/** The chapters, with a box that filters them by title and summary while typing. */
export default function ChapterList({ base, label, hint, chapters }: Props) {
  const [query, setQuery] = useState("");
  const words = normalizeArabic(query).split(/\s+/).filter(Boolean);
  const shown = chapters.filter(({ number, title, summary }) => {
    const text = normalizeArabic(`${number} ${title} ${summary}`);
    return words.every((word) => text.includes(word));
  });

  return (
    <>
      <label className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-[var(--muted)] focus-within:border-[var(--emerald)]">
        <Search size={19} className="shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={`ابحث في ${label}`}
          placeholder={hint}
          className="w-full bg-transparent text-base leading-8 text-[var(--emerald-deep)] outline-none placeholder:text-sm placeholder:text-[var(--muted)]"
        />
      </label>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">لا توجد نتائج مطابقة لبحثك.</p>
      ) : (
        <ol className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          {shown.map(({ number, title, summary }) => (
            <li key={number}>
              <Link
                href={`${base}/${number}`}
                className="group flex h-full items-start gap-3 rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-sm font-bold text-[var(--emerald)]">
                  {number.toLocaleString("ar-LB")}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-base leading-8 text-[var(--emerald-deep)] group-hover:text-[var(--emerald)]">{title}</strong>
                  {summary && <small className="mt-0.5 line-clamp-2 text-sm leading-7 text-[var(--muted)]">{summary}</small>}
                </span>
                <ChevronLeft size={18} className="mt-2 shrink-0 text-[var(--muted)]" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
