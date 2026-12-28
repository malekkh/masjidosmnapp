import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Info, Sparkles } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import CopyLinkButton from "@/components/CopyLinkButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { fadailSummary, getFadail, type FadailBlock, type FadailChapter } from "@/lib/fadail";
import { amiriQuran } from "@/lib/fonts";

type Props = { params: Promise<{ number: string }> };

function findChapter(number: string) {
  return /^[1-9]\d*$/.test(number) ? getFadail()[Number(number) - 1] : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const chapter = findChapter((await params).number);
  if (!chapter) return {};
  return { title: `${chapter.title} | فضائل الأعمال`, description: fadailSummary(chapter) };
}

export default async function FadailChapterPage({ params }: Props) {
  const chapter = findChapter((await params).number);
  if (!chapter) notFound();
  const chapters = getFadail();
  const previous = chapters[chapter.number - 2];
  const next = chapters[chapter.number];

  return (
    <main className={`min-h-screen ${amiriQuran.variable}`}>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-10">
        <Link href="/fadail" className="text-sm font-bold text-[var(--emerald)]">
          ← فضائل الأعمال
        </Link>
        <article className="mt-6">
          <p className="text-sm font-bold text-[var(--amber)]">
            الباب {chapter.number.toLocaleString("ar-LB")} من {chapters.length.toLocaleString("ar-LB")}
          </p>
          <h1 className="mt-2 text-2xl font-black leading-[1.7] text-[var(--emerald-deep)] sm:text-3xl sm:leading-[1.6]">{chapter.title}</h1>
          <div className="mt-6 space-y-4">
            {chapter.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </div>
          <CopyLinkButton
            path={`/fadail/${chapter.number}`}
            className="mt-6 flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--emerald)]"
          />
        </article>

        <nav aria-label="الأبواب" className="mt-8 grid grid-cols-1 gap-3 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
          {previous && <Neighbor chapter={previous} />}
          {next && <Neighbor chapter={next} forward />}
        </nav>
      </div>
      <SiteFooter />
    </main>
  );
}

function Block({ block }: { block: FadailBlock }) {
  if (block.kind === "virtue") {
    return (
      <p className="flex items-start gap-3 rounded-2xl bg-[var(--tint)] px-5 py-4 text-base font-bold leading-8 text-[var(--emerald)] sm:text-lg">
        <Sparkles size={20} className="mt-1.5 shrink-0 text-[var(--amber)]" /> {block.text}
      </p>
    );
  }
  if (block.kind === "note") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-dashed border-[var(--line)] px-5 py-4 text-sm leading-7 text-[var(--muted)] sm:text-base sm:leading-8">
        <Info size={18} className="mt-1.5 shrink-0 text-[var(--emerald)]" />
        <div className="min-w-0">
          <p>
            {block.label && <strong className="text-[var(--emerald-deep)]">{block.label}: </strong>}
            {block.text}
          </p>
          {block.items.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pr-5">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }
  // Quran verses inside ﴿ ﴾ use the Quran font.
  const [, before, verse, after] = block.text.match(/^([^﴿]*)(﴿.*﴾)([^﴾]*)$/) ?? [];
  return (
    <figure className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-6">
      <blockquote className="break-words text-lg leading-10 text-[var(--emerald-deep)]">
        {verse ? (
          <>
            {before}
            <span className="font-quran text-2xl leading-[2.3]">{verse}</span>
            {after}
          </>
        ) : (
          block.text
        )}
      </blockquote>
      <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
        <span className="text-xs font-bold text-[var(--amber)] sm:text-sm">{block.source}</span>
        <CopyButton text={`${block.text}\n${block.source}`} />
      </figcaption>
    </figure>
  );
}

function Neighbor({ chapter, forward = false }: { chapter: FadailChapter; forward?: boolean }) {
  return (
    <Link
      href={`/fadail/${chapter.number}`}
      className={`flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-4 text-sm hover:bg-[var(--tint-soft)] ${forward ? "justify-end text-left sm:col-start-2" : ""}`}
    >
      {!forward && <ArrowRight size={18} className="shrink-0 text-[var(--emerald)]" />}
      <span className="min-w-0">
        <small className="block text-xs text-[var(--muted)]">{forward ? "الباب التالي" : "الباب السابق"}</small>
        <strong className="line-clamp-2 leading-7 text-[var(--emerald-deep)]">{chapter.title}</strong>
      </span>
      {forward && <ArrowLeft size={18} className="shrink-0 text-[var(--emerald)]" />}
    </Link>
  );
}
