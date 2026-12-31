import type { Metadata } from "next";
import QuranIndex from "@/components/quran/QuranIndex";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { amiriQuran } from "@/lib/fonts";
import { getJuzParts, getSurah, getSurahs } from "@/lib/quran";

export const metadata: Metadata = {
  title: "القرآن الكريم وتفسيره | مسجد عثمان بن عفان",
  description: "القرآن الكريم بالرسم العثماني مع التفسير الميسر لكل آية، مرتبًا بالسور والأجزاء.",
};

export default function QuranPage() {
  const juz = getJuzParts();
  const surahs = getSurahs().map((surah) => ({ ...surah, juz: juz.find(({ parts }) => parts.some(({ number }) => number === surah.number))!.number }));
  // al-Isra 9, up to "أقوم".
  const verse = getSurah(17)!.ayahs[8].text.split(" ").slice(0, 7).join(" ");

  return (
    <main className={`flex min-h-screen flex-col ${amiriQuran.variable}`}>
      <SiteHeader />
      <header className="hero-pattern border-b-4 border-[var(--amber)] px-5 py-10 text-center text-white sm:py-14">
        <h1 className="text-3xl font-black text-[var(--amber)] sm:text-5xl">القرآن الكريم</h1>
        <p className="font-quran mt-5 text-2xl leading-[2.2] sm:text-3xl sm:leading-[2.2]">﴿{verse}﴾</p>
        <p className="mt-3 text-sm text-white/80 sm:text-base">اقرأ القرآن بالرسم العثماني، مع التفسير الميسر لكل آية</p>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-8">
        <QuranIndex surahs={surahs} juz={juz} />
      </div>
      <SiteFooter />
    </main>
  );
}
