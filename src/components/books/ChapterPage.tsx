import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Info, Sparkles } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import CopyLinkButton from "@/components/CopyLinkButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { BOOKS, chapterSummary, getChapters, type Block, type BookSlug, type Chapter } from "@/lib/books";
import { amiriQuran } from "@/lib/fonts";

type RouteProps = { params: Promise<{ number: string }> };

function findChapter(book: BookSlug, number: string) {
  return /^[1-9]\d*$/.test(number) ? getChapters(book)[Number(number) - 1] : undefined;
}

export async function chapterMetadata(book: BookSlug, { params }: RouteProps): Promise<Metadata> {
  const chapter = findChapter(book, (await params).number);
  if (!chapter) return {};
  return { title: `${chapter.title} | ${BOOKS[book].title}`, description: chapterSummary(chapter) || BOOKS[book].description };
}

/** One chapter of a text from content/. */
export default async function ChapterPage({ book, params }: RouteProps & { book: BookSlug }) {
  const chapter = findChapter(book, (await params).number);
  if (!chapter) notFound();
  const chapters = getChapters(book);
  const previous = chapters[chapter.number - 2];
  const next = chapters[chapter.number];

  return (
    <main className={`min-h-screen ${amiriQuran.variable}`}>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-10">
        <Link href={`/${book}`} className="text-sm font-bold text-[var(--emerald)]">
          ← {BOOKS[book].title}
        </Link>
        <article className="mt-6">
          <p className="text-sm font-bold text-[var(--amber)]">
            {BOOKS[book].unit.the} {chapter.number.toLocaleString("ar-LB")} من {chapters.length.toLocaleString("ar-LB")}
          </p>
          <h1 className="mt-2 text-2xl font-black leading-[1.7] text-[var(--emerald-deep)] sm:text-3xl sm:leading-[1.6]">{chapter.title}</h1>
          <div className="mt-6 space-y-4">
            {chapter.blocks.map((block, index) => (
              <BlockView key={index} block={block} prose={"prose" in BOOKS[book]} />
            ))}
          </div>
          <CopyLinkButton
            path={`/${book}/${chapter.number}`}
            className="mt-6 flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--emerald)]"
          />
        </article>

        <nav aria-label="التنقل" className="mt-8 grid grid-cols-1 gap-3 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
          {previous && <Neighbor book={book} chapter={previous} />}
          {next && <Neighbor book={book} chapter={next} forward />}
        </nav>
      </div>
      <SiteFooter />
    </main>
  );
}

function BlockView({ block, prose }: { block: Block; prose: boolean }) {
  if (block.kind === "virtue") {
    return (
      <p className="flex items-start gap-3 rounded-2xl bg-[var(--tint)] px-5 py-4 text-base font-bold leading-8 text-[var(--emerald)] sm:text-lg">
        <Sparkles size={20} className="mt-1.5 shrink-0 text-[var(--amber)]" /> {block.text}
      </p>
    );
  }
  if (block.kind === "note" && prose) {
    return (
      <div className="text-base leading-9 text-[var(--emerald-deep)] sm:text-lg sm:leading-10">
        <p>
          <RichText text={block.text} />
        </p>
        <Items items={block.items} />
      </div>
    );
  }
  if (block.kind === "note") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-dashed border-[var(--line)] px-5 py-4 text-sm leading-7 text-[var(--muted)] sm:text-base sm:leading-8">
        <Info size={18} className="mt-1.5 shrink-0 text-[var(--emerald)]" />
        <div className="min-w-0">
          <p>
            <RichText text={block.text} />
          </p>
          <Items items={block.items} />
        </div>
      </div>
    );
  }
  return (
    <figure className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-6">
      <blockquote className="break-words text-lg leading-10 text-[var(--emerald-deep)]">
        <RichText text={block.text} />
      </blockquote>
      <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
        <span className="text-xs font-bold text-[var(--amber)] sm:text-sm">{block.source}</span>
        <CopyButton text={[block.text, block.source].filter(Boolean).join("\n")} />
      </figcaption>
    </figure>
  );
}

function Items({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-2 list-disc space-y-1 pr-5">
      {items.map((item) => (
        <li key={item}>
          <RichText text={item} />
        </li>
      ))}
    </ul>
  );
}

/** Text with its **bold** words, and its Quran verses, inside ﴿ ﴾, in the Quran font. */
function RichText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|﴿(?:[^﴿﴾]|﴿[^﴿﴾]*﴾)*﴾)/).map((part, index) => {
    if (part.startsWith("**")) return <strong key={index} className="text-[var(--emerald-deep)]">{part.slice(2, -2)}</strong>;
    if (part.startsWith("﴿")) return <span key={index} className="font-quran text-2xl leading-[2.3]">{part}</span>;
    return part;
  });
}

function Neighbor({ book, chapter, forward = false }: { book: BookSlug; chapter: Chapter; forward?: boolean }) {
  return (
    <Link
      href={`/${book}/${chapter.number}`}
      className={`flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-4 text-sm hover:bg-[var(--tint-soft)] ${forward ? "justify-end text-left sm:col-start-2" : ""}`}
    >
      {!forward && <ArrowRight size={18} className="shrink-0 text-[var(--emerald)]" />}
      <span className="min-w-0">
        <small className="block text-xs text-[var(--muted)]">{BOOKS[book].unit.the} {forward ? "التالي" : "السابق"}</small>
        <strong className="line-clamp-2 leading-7 text-[var(--emerald-deep)]">{chapter.title}</strong>
      </span>
      {forward && <ArrowLeft size={18} className="shrink-0 text-[var(--emerald)]" />}
    </Link>
  );
}
