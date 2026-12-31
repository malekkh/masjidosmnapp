// Downloads the Quran section's texts into content/quran/, checks them, and only then writes them.
//   node scripts/import-quran.mjs
// Quran text and surah details: tanzil.net (CC BY 3.0, verbatim copies only, with its copyright notice and a link).
// Tafsir: التفسير الميسر from QuranEnc.com, which allows republishing it unmodified, with the source and the version.
// After updating, compare TAFSIR_VERSION with https://quranenc.com/ar/browse/arabic_moyassar.
import { mkdir, writeFile } from "node:fs/promises";
import vm from "node:vm";

const TAFSIR_VERSION = "V1.0.1";
const DIR = new URL("../content/quran/", import.meta.url);
const TANZIL = "https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&tatweel=true&outType=txt-2&agree=true&quranType=";

function check(ok, message) {
  if (!ok) throw new Error(message);
}

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      check(response.ok, `${response.status} ${url}`);
      return await response.text();
    } catch (error) {
      if (attempt === 4) throw error;
    }
  }
}

/** "2|255|text" lines to [surah][ayah]. */
function parseTanzil(file) {
  const surahs = [];
  for (const line of file.split(/\r?\n/)) {
    const match = line.match(/^(\d+)\|(\d+)\|(.+)$/);
    if (!match) continue;
    const ayahs = (surahs[match[1] - 1] ??= []);
    check(ayahs.length === match[2] - 1, `ayah out of order: ${match[1]}:${match[2]}`);
    ayahs.push(match[3]);
  }
  return surahs;
}

/** Only the letters, so two spellings of the marks can be compared. */
const letters = (text) => text.normalize("NFD").replace(/[^\u0621-\u063A\u0641-\u064A\u0671]/g, "").replace(/[ءأإآٱؤئا]/g, "").replace(/[ىي]/g, "");

const [uthmani, simple, metadata] = await Promise.all([get(`${TANZIL}uthmani`), get(`${TANZIL}simple-clean`), get("https://tanzil.net/res/text/metadata/quran-data.js")]);
const text = parseTanzil(uthmani);
const plain = parseTanzil(simple);
const data = vm.runInNewContext(`${metadata}; QuranData`);

/** Names of surahs that Tanzil's list spells differently from the printed mushaf. This is not the Quran text itself. */
const NAMES = { ابراهيم: "إبراهيم", سبإ: "سبأ", الانسان: "الإنسان", النبإ: "النبأ", الإنفطار: "الانفطار", الإنشقاق: "الانشقاق" };

const surahs = data.Sura.slice(1, 115).map(([, ayahs, order, , name, , , type], index) => ({
  number: index + 1,
  name: NAMES[name] ?? name,
  ayahs,
  type: type === "Meccan" ? "makki" : "madani",
  order,
}));
const juz = data.Juz.slice(1, 31).map(([surah, ayah]) => ({ surah, ayah }));

const tafsir = [];
const numbers = surahs.map(({ number }) => number);
let differing = 0;
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let number = numbers.shift(); number; number = numbers.shift()) {
      const { result } = JSON.parse(await get(`https://quranenc.com/api/v1/translation/sura/arabic_moyassar/${number}`));
      check(result.length === surahs[number - 1].ayahs, `tafsir of surah ${number} has ${result.length} ayahs`);
      tafsir[number - 1] = result.map((row, index) => {
        check(Number(row.sura) === number && Number(row.aya) === index + 1, `tafsir out of order at ${number}:${index + 1}`);
        check(row.translation?.trim(), `no tafsir for ${number}:${index + 1}`);
        // QuranEnc's own copy of the ayah has to be the same ayah, which also proves the tafsir belongs to it.
        const ours = letters(text[number - 1][index]);
        const theirs = letters(row.arabic_text);
        if (!theirs || !ours.endsWith(theirs)) {
          differing += 1;
          console.log(`letters differ at ${number}:${index + 1}\n  ${text[number - 1][index]}\n  ${row.arabic_text}`);
        }
        return row.translation;
      });
    }
  }),
);

check(surahs.length === 114 && juz.length === 30, "surahs or juz missing");
for (const { number, ayahs } of surahs) check(text[number - 1]?.length === ayahs && plain[number - 1]?.length === ayahs, `surah ${number} is incomplete`);
check(text.flat().length === 6236 && tafsir.flat().length === 6236, "not 6236 ayahs");
check(differing === 0, `${differing} ayahs differ between the two sources`);

await mkdir(DIR, { recursive: true });
await writeFile(new URL("uthmani.txt", DIR), uthmani);
await writeFile(new URL("simple-clean.txt", DIR), simple);
await writeFile(new URL("surahs.json", DIR), `${JSON.stringify({ surahs, juz })}\n`);
await writeFile(
  new URL("muyassar.json", DIR),
  `{"title":"التفسير الميسر","version":"${TAFSIR_VERSION}","tafsir":[\n${tafsir.map((surah) => JSON.stringify(surah)).join(",\n")}\n]}\n`,
);
console.log("written: 114 surahs, 6236 ayahs, each with its tafsir");
