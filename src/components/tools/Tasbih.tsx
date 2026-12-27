"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { RotateCcw } from "lucide-react";

const PHRASES = ["سبحان الله", "الحمد لله", "الله أكبر", "لا إله إلا الله", "أستغفر الله", "اللهم صلِّ على محمد"] as const;
const TARGETS = [33, 100, 0] as const; // 0 = no target
const STORAGE_KEY = "tasbih-v1";

type Saved = { phrase: number; target: number; counts: number[] };

function load(): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Saved | null;
    if (!saved || !Array.isArray(saved.counts)) return null;
    return saved;
  } catch {
    return null;
  }
}

const toArabic = (n: number) => n.toLocaleString("ar-LB");

const noSubscribe = () => () => {};

/** Digital tasbih: tap to count, one counter per phrase, kept on this device. */
export default function Tasbih() {
  // The saved counts live in localStorage, which only exists in the browser:
  // render a placeholder on the server, then the counter once on the client.
  const isClient = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!isClient) return <div className="mx-auto aspect-square w-full max-w-[18rem] rounded-full bg-white shadow-md" aria-hidden />;
  return <Counter />;
}

function Counter() {
  const [initial] = useState(load);
  const [phrase, setPhrase] = useState(() => Math.min(Math.max(initial?.phrase ?? 0, 0), PHRASES.length - 1));
  const [target, setTarget] = useState<number>(() =>
    initial && (TARGETS as readonly number[]).includes(initial.target) ? initial.target : 33,
  );
  const [counts, setCounts] = useState<number[]>(() => PHRASES.map((_, i) => Number(initial?.counts[i]) || 0));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ phrase, target, counts }));
  }, [phrase, target, counts]);

  const count = counts[phrase];
  const round = target ? Math.floor(count / target) : 0;
  const inRound = target ? count % target : count;
  const progress = target ? inRound / target : 0;

  function tap() {
    const next = count + 1;
    setCounts((all) => all.map((c, i) => (i === phrase ? next : c)));
    if (navigator.vibrate) navigator.vibrate(target && next % target === 0 ? [80, 60, 80] : 12);
  }

  function reset() {
    setCounts((all) => all.map((c, i) => (i === phrase ? 0 : c)));
  }

  const R = 120;
  const circumference = 2 * Math.PI * R;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center">
      <div className="flex flex-wrap justify-center gap-2">
        {PHRASES.map((text, i) => (
          <button
            key={text}
            type="button"
            onClick={() => setPhrase(i)}
            aria-pressed={i === phrase}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
              i === phrase
                ? "border-[var(--emerald)] bg-[var(--emerald)] text-white"
                : "border-[var(--line)] bg-white text-[var(--emerald-deep)] hover:border-[var(--emerald)]"
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={tap}
        aria-label={`${PHRASES[phrase]}، العدد ${count}`}
        className="relative mt-8 aspect-square w-full max-w-[18rem] touch-manipulation select-none rounded-full bg-white shadow-md outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-[var(--tint)]"
      >
        <svg viewBox="0 0 260 260" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
          <circle cx="130" cy="130" r={R} fill="none" stroke="var(--tint)" strokeWidth="10" />
          {target > 0 && (
            <circle
              cx="130"
              cy="130"
              r={R}
              fill="none"
              stroke="var(--emerald)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="transition-[stroke-dashoffset] duration-200"
            />
          )}
        </svg>
        <span className="relative flex h-full flex-col items-center justify-center">
          <span className="text-lg font-bold text-[var(--emerald-deep)]">{PHRASES[phrase]}</span>
          <span className="mt-1 text-6xl font-black tabular-nums text-[var(--emerald)]">{toArabic(target ? inRound : count)}</span>
          <span className="mt-2 text-xs text-[var(--muted)]">
            {target ? `من ${toArabic(target)} · الدورة ${toArabic(round + 1)}` : "اضغط للتسبيح"}
          </span>
        </span>
      </button>

      <p className="mt-4 text-sm text-[var(--muted)]">
        المجموع: <strong className="text-[var(--emerald-deep)]">{toArabic(count)}</strong>
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <div className="flex rounded-full border border-[var(--line)] bg-white p-1" role="group" aria-label="عدد الدورة">
          {TARGETS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTarget(t)}
              aria-pressed={t === target}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
                t === target ? "bg-[var(--tint)] text-[var(--emerald)]" : "text-[var(--muted)]"
              }`}
            >
              {t ? toArabic(t) : "بلا حد"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={reset}
          disabled={count === 0}
          className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--emerald-deep)] transition-colors hover:border-[var(--amber)] disabled:opacity-40"
        >
          <RotateCcw size={15} /> تصفير
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-[var(--muted)]">يُحفظ العدد على هذا الجهاز فقط.</p>
    </div>
  );
}
