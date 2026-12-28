import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import ChapterList from "@/components/books/ChapterList";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { BOOKS, chapterSummary, getChapters, type BookSlug } from "@/lib/books";

/** The first page of a text from content/: its title and the list of chapters. */
export default function BookPage({ book, icon: Icon }: { book: BookSlug; icon: LucideIcon }) {
  const { title, description, searchHint } = BOOKS[book];
  const chapters = getChapters(book).map((chapter) => ({ number: chapter.number, title: chapter.title, summary: chapterSummary(chapter) }));

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-5 pb-16 pt-10">
        <Link href="/" className="text-sm font-bold text-[var(--emerald)]">
          ← العودة للرئيسية
        </Link>
        <header className="mb-8 mt-6 text-center">
          <Icon className="mx-auto text-[var(--emerald)]" size={40} />
          <h1 className="mt-4 text-2xl font-black leading-[1.6] text-[var(--emerald-deep)] sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">{description}</p>
          <p className="mt-3 text-xs font-bold text-[var(--amber)]">{chapters.length.toLocaleString("ar-LB")} {chapters.length > 99 ? "باب" : "بابًا"}</p>
        </header>
        <ChapterList base={`/${book}`} label={title} hint={searchHint} chapters={chapters} />
      </div>
      <SiteFooter />
    </main>
  );
}
