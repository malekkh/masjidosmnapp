"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AArrowDown, AArrowUp, BookOpen, ChevronLeft, ChevronRight, Rows3, X } from "lucide-react";
import CopyLinkButton from "@/components/CopyLinkButton";
import { LAST_READ, save, useSaved } from "@/components/quran/saved";
import { juzColor, toArabic } from "@/components/quran/shared";
import type { Ayah } from "@/lib/quran";

const MODE = "quran-mode";
const SIZE = "quran-size";
const SIZES = ["1.35rem", "1.6rem", "1.9rem", "2.25rem", "2.7rem"];

const colorOf = (juz: number) => ({ "--juz": juzColor(juz) }) as CSSProperties;

/** The tafsir as published; the words it quotes from the Quran get the Quran font. */
function Tafsir({ text }: { text: string }) {
  return (
    <span className="whitespace-pre-line">
      {text.split(/(﴿[^﴾]*﴾)/).map((part, i) => (part.startsWith("﴿") ? <span key={i} className="font-quran text-[1.25em] text-[var(--juz)]">{part}</span> : part))}
    </span>
  );
}

function AyahEnd({ number }: { number: number }) {
  return <span className="text-[var(--juz)]">{`\u06DD${toArabic(number)}`}</span>;
}

/** Neighbouring ayahs that the tafsir explains together, with the same text, share one card. */
function groupByTafsir(ayahs: Ayah[]) {
  const groups: Ayah[][] = [];
  for (const ayah of ayahs) {
    const last = groups.at(-1);
    if (last && last[0].tafsir === ayah.tafsir && last[0].juz === ayah.juz) last.push(ayah);
    else groups.push([ayah]);
  }
  return groups;
}

function JuzMark({ juz }: { juz: number }) {
  return (
    <span className="my-5 flex items-center gap-4 font-sans text-sm font-bold text-[var(--juz)]" style={colorOf(juz)}>
      <span className="h-px flex-1 bg-[var(--juz)]/40" />
      بداية الجزء {toArabic(juz)}
      <span className="h-px flex-1 bg-[var(--juz)]/40" />
    </span>
  );
}

export default function SurahReader({ surah, name, basmala, ayahs }: { surah: number; name: string; basmala: string | null; ayahs: Ayah[] }) {
  const withTafsir = useSaved(MODE) === "tafsir";
  const saved = Number(useSaved(SIZE) ?? NaN);
  const size = Number.isInteger(saved) && saved >= 0 && saved < SIZES.length ? saved : 2;
  const [open, setOpen] = useState<number | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const current = useRef(0); // the ayah being read; 0 before the first look at the address

  // Remembers the place, for "continue reading", and keeps it when the view changes.
  useEffect(() => {
    if (current.current === 0) {
      const linked = Number(location.hash.match(/^#ayah-(\d+)$/)?.[1]);
      current.current = linked >= 1 && linked <= ayahs.length ? linked : 1;
    }
    if (current.current > 1) document.getElementById(`ayah-${current.current}`)?.scrollIntoView({ behavior: "instant" });
    save(LAST_READ, `${surah}:${current.current}`);

    const visible = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const number = Number((target as HTMLElement).dataset.ayah);
          if (isIntersecting) visible.add(number);
          else visible.delete(number);
        }
        if (visible.size === 0) return;
        // The first ayah that starts on the screen; the end of a longer one may still be above it.
        const inOrder = [...visible].sort((a, b) => a - b);
        const starts = (number: number) => (document.getElementById(`ayah-${number}`)?.getClientRects()[0]?.top ?? 0) >= 140;
        current.current = inOrder.find(starts) ?? inOrder[0];
        save(LAST_READ, `${surah}:${current.current}`);
      },
      { rootMargin: "-160px 0px -50% 0px" }, // below the sticky bars, upper half of the screen
    );
    container.current?.querySelectorAll("[data-ayah]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [surah, ayahs, withTafsir]);

  useEffect(() => {
    if (open === null) return;
    const close = (event: globalThis.KeyboardEvent) => event.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  /** Opens the tafsir, and moves the ayah out from under the panel. */
  function show(number: number) {
    setOpen(number);
    document.getElementById(`ayah-${number}`)?.scrollIntoView({ block: "nearest" });
  }

  function onKey(event: KeyboardEvent, number: number) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    show(number);
  }

  const startsJuz = (ayah: Ayah) => ayah.number > 1 && ayahs[ayah.number - 2].juz !== ayah.juz;
  const selected = open === null || withTafsir ? null : ayahs[open - 1];
  const tool = "flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-sm font-bold transition-colors disabled:opacity-30";

  return (
    <>
      <div className="sticky top-20 z-30 -mx-5 border-b border-[var(--line)] bg-[var(--background)]/95 px-5 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-white p-1.5 shadow-sm">
          <div role="group" aria-label="طريقة العرض" className="flex gap-1">
            {[
              { value: "mushaf", label: "المصحف", Icon: BookOpen, active: !withTafsir },
              { value: "tafsir", label: "مع التفسير", Icon: Rows3, active: withTafsir },
            ].map(({ value, label, Icon, active }) => (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setOpen(null);
                  save(MODE, value);
                }}
                className={`${tool} ${active ? "bg-[var(--emerald)] text-white" : "text-[var(--muted)] hover:bg-[var(--tint)]"}`}
              >
                <Icon size={17} className="hidden sm:block" /> {label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="حجم الخط" className="flex text-[var(--emerald)]">
            <button type="button" aria-label="تصغير الخط" disabled={size === 0} onClick={() => save(SIZE, String(size - 1))} className={`${tool} hover:bg-[var(--tint)]`}>
              <AArrowDown size={20} />
            </button>
            <button type="button" aria-label="تكبير الخط" disabled={size === SIZES.length - 1} onClick={() => save(SIZE, String(size + 1))} className={`${tool} hover:bg-[var(--tint)]`}>
              <AArrowUp size={20} />
            </button>
          </div>
        </div>
      </div>

      <div ref={container} style={{ "--quran-size": SIZES[size] } as CSSProperties} className="mt-6">
        {basmala && <p className="font-quran mb-6 text-center text-[length:var(--quran-size)] leading-[2.2] text-[var(--gold-dark)]">{basmala}</p>}

        {withTafsir ? (
          <div className="space-y-5">
            {groupByTafsir(ayahs).map((group) => {
              const [first] = group;
              const last = group[group.length - 1];
              return (
                <Fragment key={first.number}>
                  {startsJuz(first) && <JuzMark juz={first.juz} />}
                  <article style={colorOf(first.juz)} className="overflow-hidden rounded-3xl border border-[color-mix(in_srgb,var(--juz)_25%,white)] bg-white shadow-sm">
                    <header className="flex items-center justify-between gap-3 bg-[color-mix(in_srgb,var(--juz)_9%,white)] px-5 py-2.5">
                      <span className="rounded-full bg-[var(--juz)] px-3 py-1 text-xs font-bold text-white">
                        {group.length > 1 ? `الآيات ${toArabic(first.number)}–${toArabic(last.number)}` : `الآية ${toArabic(first.number)}`}
                      </span>
                      <CopyLinkButton path={`/quran/${surah}#ayah-${first.number}`} className="flex items-center gap-1.5 text-xs font-bold text-[var(--juz)]" />
                    </header>
                    <p className="font-quran px-5 py-5 text-[length:var(--quran-size)] leading-[2.3] text-[var(--emerald-deep)] sm:px-7">
                      {group.map((ayah) => (
                        <span key={ayah.number} id={`ayah-${ayah.number}`} data-ayah={ayah.number} className="scroll-mt-60">
                          {ayah.text} <AyahEnd number={ayah.number} />{" "}
                        </span>
                      ))}
                    </p>
                    <div className="border-t border-[var(--line)] bg-[#fdf8ec] px-5 py-4 sm:px-7">
                      <h3 className="mb-1.5 text-xs font-bold text-[var(--gold-dark)]">التفسير الميسر</h3>
                      <p className="text-sm leading-8 text-[var(--foreground)] sm:text-base sm:leading-9">
                        <Tafsir text={first.tafsir} />
                      </p>
                    </div>
                  </article>
                </Fragment>
              );
            })}
          </div>
        ) : (
          <>
            <p className="mb-3 text-center text-xs text-[var(--muted)]">اضغط على أي آية لقراءة تفسيرها</p>
            <div className="font-quran rounded-3xl border-2 border-[var(--amber)] bg-[#fffdf6] px-5 py-6 text-justify text-[length:var(--quran-size)] leading-[2.4] text-[var(--emerald-deep)] shadow-sm outline outline-1 outline-offset-4 outline-[var(--amber)]/50 sm:px-10 sm:py-9">
              {ayahs.map((ayah) => (
                <Fragment key={ayah.number}>
                  {startsJuz(ayah) && <JuzMark juz={ayah.juz} />}
                  <span
                    id={`ayah-${ayah.number}`}
                    data-ayah={ayah.number}
                    role="button"
                    tabIndex={0}
                    aria-expanded={open === ayah.number}
                    onClick={() => show(ayah.number)}
                    onKeyDown={(event) => onKey(event, ayah.number)}
                    style={colorOf(ayah.juz)}
                    className={`scroll-mt-44 scroll-mb-[55vh] cursor-pointer rounded-lg box-decoration-clone outline-none transition-colors target:bg-[#fbeecb] focus-visible:bg-[#fbeecb] hover:bg-[color-mix(in_srgb,var(--juz)_10%,transparent)] ${open === ayah.number ? "bg-[color-mix(in_srgb,var(--juz)_16%,transparent)]" : ""}`}
                  >
                    {ayah.text} <AyahEnd number={ayah.number} />
                  </span>{" "}
                </Fragment>
              ))}
            </div>
          </>
        )}
      </div>

      {selected && (
        <section
          role="dialog"
          aria-label={`تفسير الآية ${toArabic(selected.number)}`}
          style={colorOf(selected.juz)}
          className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[50vh] max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-b-0 border-[var(--juz)] bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.25)]"
        >
          <header className="flex items-center gap-1 bg-[var(--juz)] py-2.5 pe-2 ps-5 text-white">
            <strong className="min-w-0 flex-1 truncate text-sm sm:text-base">
              التفسير الميسر · {name} {toArabic(selected.number)}
            </strong>
            <button type="button" aria-label="الآية السابقة" disabled={selected.number === 1} onClick={() => show(selected.number - 1)} className={`${tool} hover:bg-white/15`}>
              <ChevronRight size={20} />
            </button>
            <button type="button" aria-label="الآية التالية" disabled={selected.number === ayahs.length} onClick={() => show(selected.number + 1)} className={`${tool} hover:bg-white/15`}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" aria-label="إغلاق" onClick={() => setOpen(null)} className={`${tool} hover:bg-white/15`}>
              <X size={20} />
            </button>
          </header>
          <div key={selected.number} aria-live="polite" className="overflow-y-auto px-5 py-4 sm:px-7">
            <p className="text-base leading-9">
              <Tafsir text={selected.tafsir} />
            </p>
            <CopyLinkButton path={`/quran/${surah}#ayah-${selected.number}`} className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[var(--juz)]" />
          </div>
        </section>
      )}
    </>
  );
}
