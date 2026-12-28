// Arabic is typed in several ways: ignore diacritics and tatweel, and treat similar letters as one.
// The same rules run in Postgres for stored text (src/lib/search.ts).
export const MARKS = "[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]";
export const LETTERS_FROM = "أإآٱىةؤئ";
export const LETTERS_TO = "اااايهوي";

export function normalizeArabic(text: string) {
  return text
    .toLowerCase()
    .replace(new RegExp(MARKS, "g"), "")
    .replace(new RegExp(`[${LETTERS_FROM}]`, "g"), (letter) => LETTERS_TO[LETTERS_FROM.indexOf(letter)]);
}
