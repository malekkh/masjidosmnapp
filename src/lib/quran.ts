import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { normalizeArabic } from "@/lib/arabic";

// The Quran and its tafsir are files under content/quran/, not database rows: they never change with use.
// scripts/import-quran.mjs downloads and checks them. The texts have to stay exactly as published.

export type Surah = { number: number; name: string; ayahs: number; type: "makki" | "madani"; order: number };
export type JuzStart = { surah: number; ayah: number };
export type Ayah = { number: number; text: string; tafsir: string; juz: number };

const read = (file: string) => readFileSync(path.join(process.cwd(), "content", "quran", file), "utf8");

/** Reads a file once, the first time it is needed. */
function once<T>(load: () => T) {
  let value: T | undefined;
  return () => (value ??= load());
}

/** Tanzil's "surah|ayah|text" lines as [surah][ayah]. */
function parse(file: string) {
  const surahs: string[][] = [];
  for (const line of read(file).split(/\r?\n/)) {
    const match = line.match(/^(\d+)\|\d+\|(.+)$/);
    if (match) (surahs[Number(match[1]) - 1] ??= []).push(match[2]);
  }
  return surahs;
}

const index = once(() => JSON.parse(read("surahs.json")) as { surahs: Surah[]; juz: JuzStart[] });
const uthmani = once(() => parse("uthmani.txt"));
const muyassar = once(() => JSON.parse(read("muyassar.json")) as { version: string; tafsir: string[][] });

export const getSurahs = () => index().surahs;
export const getJuzStarts = () => index().juz;
export const getTafsirVersion = () => muyassar().version;

/** The juz (1 to 30) an ayah is in. */
function juzOf(surah: number, ayah: number) {
  return index().juz.findLastIndex((start) => start.surah < surah || (start.surah === surah && start.ayah <= ayah)) + 1;
}

/** The files put the basmala in front of the first ayah, except in al-Fatiha (where it is the ayah) and at-Tawba (which has none). */
function splitBasmala(surah: number, first: string): [string | null, string] {
  if (surah === 1 || surah === 9) return [null, first];
  const words = first.split(" ");
  return [words.slice(0, 4).join(" "), words.slice(4).join(" ")];
}

export function getSurah(number: number) {
  const surah = getSurahs()[number - 1];
  if (!surah) return null;
  const texts = uthmani()[number - 1];
  const [basmala, first] = splitBasmala(number, texts[0]);
  const ayahs: Ayah[] = texts.map((text, i) => ({
    number: i + 1,
    text: i === 0 ? first : text,
    tafsir: muyassar().tafsir[number - 1][i],
    juz: juzOf(number, i + 1),
  }));
  return { ...surah, basmala, ayahs };
}

/** What each juz covers: its surahs, and the ayahs of them that are in it. */
export function getJuzParts() {
  const surahs = getSurahs();
  const juz = getJuzStarts();
  return juz.map((start, i) => {
    const next = juz[i + 1];
    const parts = surahs
      .filter(({ number }) => number >= start.surah && (!next || number < next.surah || (number === next.surah && next.ayah > 1)))
      .map(({ number, name, ayahs }) => ({
        number,
        name,
        from: number === start.surah ? start.ayah : 1,
        to: next && number === next.surah ? next.ayah - 1 : ayahs,
      }));
    return { number: i + 1, parts };
  });
}

/** For searching, in everyday spelling; what is shown is always the Uthmani text. */
const searchable = once(() =>
  parse("simple-clean.txt").flatMap((ayahs, s) =>
    ayahs.map((text, a) => ({ surah: s + 1, ayah: a + 1, text: normalizeArabic(a === 0 ? splitBasmala(s + 1, text)[1] : text) })),
  ),
);

/** Ayahs that contain every word, in the order of the Quran, and how many there are in all. */
export function searchQuran(words: string[], limit: number) {
  const matches = searchable().filter(({ text }) => words.every((word) => text.includes(word)));
  return {
    count: matches.length,
    ayahs: matches.slice(0, limit).map(({ surah, ayah }) => {
      const text = uthmani()[surah - 1][ayah - 1];
      return { surah, ayah, name: getSurahs()[surah - 1].name, text: ayah === 1 ? splitBasmala(surah, text)[1] : text };
    }),
  };
}
