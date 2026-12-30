import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import CopyLinkButton from "@/components/CopyLinkButton";
import Poster from "@/components/books/Poster";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { BOOKS, chapterSummary, chapterText, getChapters, type Block, type BookSlug, type Chapter } from "@/lib/books";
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
      <div className="mx-auto max-w-4xl px-4 pb-16 pt-10 sm:px-5">
        <div className="flex items-center justify-between gap-4 text-sm font-bold">
          <Link href={`/${book}`} className="text-[var(--emerald)]">
            ← {BOOKS[book].title}
          </Link>
          <p className="shrink-0 text-[var(--muted)]">
            {BOOKS[book].unit.the} {chapter.number.toLocaleString("ar-LB")} من {chapters.length.toLocaleString("ar-LB")}
          </p>
        </div>

        <div className="mt-8">
          <Poster number={chapter.number} title={chapter.title}>
            <div className={`space-y-5 text-lg font-medium leading-[2.1] text-[var(--poster-ink)] ${fitsColumns(chapter) ? "poster-columns" : ""}`}>
              {chapter.blocks.map((block, index) => (
                <BlockView key={index} block={block} />
              ))}
            </div>
          </Poster>
        </div>
        <CopyLinkButton
          path={`/${book}/${chapter.number}`}
          className="mt-8 flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--emerald)]"
        />

        <nav aria-label="التنقل" className="mt-8 grid grid-cols-1 gap-3 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
          {previous && <Neighbor book={book} chapter={previous} />}
          {next && <Neighbor book={book} chapter={next} forward />}
        </nav>
      </div>
      <SiteFooter />
    </main>
  );
}

/** Very short texts look empty in two columns, and long ones would make the reader scroll back up for the second. */
function fitsColumns(chapter: Chapter) {
  const { length } = chapterText(chapter);
  return length > 200 && length < 1200;
}

function BlockView({ block }: { block: Block }) {
  if (block.kind === "virtue") {
    return (
      <p className="font-bold text-[var(--poster-green)]">
        <span aria-hidden className="ml-3 inline-block h-2 w-2 rotate-45 bg-[var(--poster-gold)] align-middle" />
        {block.text}
      </p>
    );
  }
  if (block.kind === "note") {
    return (
      // A line like "The evidence:" stays in the same column as what it introduces.
      <div className={block.text.endsWith(":") && block.items.length === 0 ? "break-after-avoid" : ""}>
        {block.text && (
          <p>
            <RichText text={block.text} />
          </p>
        )}
        <Items items={block.items} />
      </div>
    );
  }
  return (
    <figure>
      <blockquote className="break-words">
        <RichText text={block.text} />
      </blockquote>
      <figcaption className="mt-1 flex break-inside-avoid items-center justify-between gap-3">
        <span className="text-sm font-bold text-[var(--poster-source)]">{block.source && `«${block.source}»`}</span>
        <CopyButton text={[block.text, block.source].filter(Boolean).join("\n")} />
      </figcaption>
    </figure>
  );
}

function Items({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-2 list-disc space-y-1 pr-5 marker:text-[var(--poster-gold)]">
      {items.map((item) => (
        <li key={item}>
          <RichText text={item} />
        </li>
      ))}
    </ul>
  );
}

/** Text with its **bold** words, its Quran verses, inside ﴿ ﴾, in the Quran font, and ﷺ and رضي الله عنه in red. */
function RichText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|﴿(?:[^﴿﴾]|﴿[^﴿﴾]*﴾)*﴾|ﷺ|رضي الله عن(?:هما|هم|هن|ها|ه))/).map((part, index) => {
    if (part.startsWith("**")) return <strong key={index} className="font-bold text-[var(--poster-green)]">{part.slice(2, -2)}</strong>;
    if (part.startsWith("﴿")) return <span key={index} className="font-quran text-2xl font-normal leading-[2.3] text-[var(--poster-verse)]">{part}</span>;
    if (part === "ﷺ") return <span key={index} className="text-[1.5em] leading-none text-[var(--poster-red)]">{part}</span>;
    if (part.startsWith("رضي الله عن")) return <span key={index} className="text-[var(--poster-red)]">{part}</span>;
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
