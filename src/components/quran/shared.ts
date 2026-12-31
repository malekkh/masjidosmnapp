export const toArabic = (n: number) => n.toLocaleString("ar-EG", { useGrouping: false });

/** Each juz has a colour, in turn, so moving from one to the next is visible. All are dark enough for white text. */
const JUZ_COLORS = ["#0f5c4d", "#4338ca", "#a8500b", "#7e22ce", "#0369a1", "#be185d"];
export const juzColor = (juz: number) => JUZ_COLORS[(juz - 1) % JUZ_COLORS.length];

/** "٧ آيات", "٢٨٦ آية". */
export function countAyahs(n: number) {
  const rest = n % 100;
  return `${toArabic(n)} ${rest >= 3 && rest <= 10 ? "آيات" : "آية"}`;
}

export const TYPE_LABEL = { makki: "مكية", madani: "مدنية" } as const;
