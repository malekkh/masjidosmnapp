import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import QuranSources from "@/components/quran/QuranSources";
import { countAyahs, juzColor, toArabic, TYPE_LABEL } from "@/components/quran/shared";
import SurahReader from "@/components/quran/SurahReader";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { amiriQuran } from "@/lib/fonts";
import { getSurah, getSurahs } from "@/lib/quran";

type Props = { params: Promise<{ surah: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getSurahs().map(({ number }) => ({ surah: String(number) }));
}

const findSurah = async (params: Props["params"]) => getSurah(Number((await params).surah));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const surah = await findSurah(params);
  if (!surah) return {};
  return {
    title: `سورة ${surah.name} مع التفسير الميسر | مسجد عثمان بن عفان`,
    description: `سورة ${surah.name} مكتوبة بالرسم العثماني مع التفسير الميسر، ${TYPE_LABEL[surah.type]}، ${countAyahs(surah.ayahs.length)}.`,
  };
}

export default async function SurahPage({ params }: Props) {
  const surah = await findSurah(params);
  if (!surah) notFound();

  const previous = getSurahs()[surah.number - 2];
  const next = getSurahs()[surah.number];
  const nav = "flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-bold text-[var(--emerald)] transition hover:border-[var(--emerald)]";

  return (
    <main className={`min-h-screen ${amiriQuran.variable}`} style={{ "--juz": juzColor(surah.ayahs[0].juz) } as CSSProperties}>
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-5 pb-16 pt-6">
        <Link href="/quran" className="text-sm font-bold text-[var(--emerald)]">
          ← كل السور
        </Link>
        <header className="mb-4 mt-5 rounded-3xl border-2 border-[var(--amber)] bg-[linear-gradient(135deg,var(--juz),color-mix(in_srgb,var(--juz)_55%,black))] px-5 py-8 text-center text-white shadow-md">
          <h1 className="text-3xl font-black sm:text-4xl">سورة {surah.name}</h1>
          <p className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-bold sm:text-sm">
            {[`السورة ${toArabic(surah.number)}`, TYPE_LABEL[surah.type], countAyahs(surah.ayahs.length), `الجزء ${toArabic(surah.ayahs[0].juz)}`].map((fact) => (
              <span key={fact} className="rounded-full bg-white/15 px-3 py-1.5">
                {fact}
              </span>
            ))}
          </p>
        </header>

        <SurahReader key={surah.number} surah={surah.number} name={surah.name} basmala={surah.basmala} ayahs={surah.ayahs} />

        <nav aria-label="السور" className="mt-8 flex justify-between gap-3">
          {previous ? (
            <Link href={`/quran/${previous.number}`} className={nav}>
              <ChevronRight size={18} /> {previous.name}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/quran/${next.number}`} className={nav}>
              {next.name} <ChevronLeft size={18} />
            </Link>
          )}
        </nav>
        <p className="mt-6 text-center text-sm">
          <a
            href={`https://surahquran.com/page/${surah.number}.html`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-[var(--gold-dark)] hover:underline"
          >
            <ExternalLink size={15} /> المزيد من التفاسير لهذه السورة في موقع surahquran.com
          </a>
        </p>
        <QuranSources />
      </div>
      <SiteFooter />
    </main>
  );
}
