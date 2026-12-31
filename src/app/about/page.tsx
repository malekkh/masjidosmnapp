import type { Metadata } from "next";
import Image from "next/image";
import QuranSources from "@/components/quran/QuranSources";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { ABOUT_CLOSING, ABOUT_PARAGRAPHS } from "@/lib/about";
import emblem from "../../../public/logo.jpg";

export const metadata: Metadata = {
  title: "نبذة عن المسجد | مسجد عثمان بن عفان",
  description: "تأسَّس مسجد عثمان بن عفان رضي الله عنه في برقايل - عكار عام 1993م، ليكون منارةً للعلم والإيمان.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <article className="mx-auto max-w-4xl px-5 pb-16 pt-12">
        <header className="text-center">
          <p className="mb-6 inline-flex rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-bold text-[var(--emerald)] sm:text-sm">نبذة عن المسجد</p>
          <Image
            src={emblem}
            alt="شعار المسجد"
            sizes="224px"
            priority
            className="mx-auto h-auto w-44 rounded-3xl border border-[var(--line)] shadow-sm sm:w-56"
          />
          <h1 className="mt-8 text-2xl font-bold leading-[1.8] text-[var(--emerald-deep)] sm:text-4xl sm:leading-[1.7]">
            مَسْجِدُ عُثْمَانَ بْنِ عَفَّانَ <span className="whitespace-nowrap text-[0.7em] text-[var(--amber)]">رضي الله عنه</span>
          </h1>
          <p className="mt-2 text-sm font-medium text-[var(--muted)] sm:text-base">برقايل – عكّار – شمال لبنان</p>
        </header>

        <div className="mt-10 space-y-6 rounded-3xl border border-[var(--line)] bg-white p-6 text-base leading-9 shadow-sm sm:p-10 sm:text-lg sm:leading-10">
          {ABOUT_PARAGRAPHS.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <p className="hero-pattern mt-8 rounded-3xl px-6 py-10 text-center text-lg font-bold leading-10 text-white sm:px-12 sm:text-2xl sm:leading-[1.9]">
          {ABOUT_CLOSING}
        </p>
        <QuranSources />
      </article>
      <SiteFooter />
    </main>
  );
}
