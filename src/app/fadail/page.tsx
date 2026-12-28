import type { Metadata } from "next";
import Link from "next/link";
import { Award } from "lucide-react";
import FadailList from "@/components/fadail/FadailList";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { fadailSummary, getFadail } from "@/lib/fadail";

export const metadata: Metadata = {
  title: "فضائل الأعمال | مسجد عثمان بن عفان",
  description: "أعمال صالحة وما ورد في فضلها من الأحاديث النبوية مع ذكر المصدر.",
};

export default function FadailPage() {
  const chapters = getFadail().map((chapter) => ({ number: chapter.number, title: chapter.title, summary: fadailSummary(chapter) }));

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-5 pb-16 pt-10">
        <Link href="/" className="text-sm font-bold text-[var(--emerald)]">
          ← العودة للرئيسية
        </Link>
        <header className="mb-8 mt-6 text-center">
          <Award className="mx-auto text-[var(--emerald)]" size={40} />
          <h1 className="mt-4 text-3xl font-black text-[var(--emerald-deep)] sm:text-4xl">فضائل الأعمال</h1>
          <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">أعمال صالحة وما ورد في فضلها من الأحاديث النبوية</p>
          <p className="mt-3 text-xs font-bold text-[var(--amber)]">{chapters.length.toLocaleString("ar-LB")} بابًا</p>
        </header>
        <FadailList chapters={chapters} />
      </div>
      <SiteFooter />
    </main>
  );
}
