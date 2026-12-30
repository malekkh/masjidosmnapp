import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

// Texts that live in Markdown files under content/, not in the database.
// To change one, edit its file and deploy.

type Book = {
  file: string;
  title: string;
  description: string;
  searchHint: string;
  /** What one chapter is called: "الباب ٣", "٩٩ بابًا". */
  unit: { the: string; counted: string };
};

const bab = { the: "الباب", counted: "بابًا" };

export const BOOKS = {
  asma: {
    file: "asma_allah_alhusna.md",
    title: "أسماء الله الحسنى",
    description: "معاني أسماء الله الحسنى وأدلتها من القرآن الكريم والسنة النبوية",
    searchHint: "ابحث عن اسم أو معنى، مثل: الرحيم",
    unit: { the: "الاسم", counted: "اسمًا" },
  },
  fadail: {
    file: "fadail_alaamal.md",
    title: "فضائل الأعمال",
    description: "أعمال صالحة وما ورد في فضلها من الأحاديث النبوية",
    searchHint: "ابحث عن عمل، مثل: الصدقة",
    unit: bab,
  },
  tanbihat: {
    file: "tanbihat.md",
    title: "تنبيهات على المحرّمات والمنهيّات",
    description: "ذنوب ومخالفات ورد التحذير منها في القرآن الكريم والسنة النبوية",
    searchHint: "ابحث عن تنبيه، مثل: الغيبة",
    unit: bab,
  },
  asila: {
    file: "asila_muhimma.md",
    title: "أسئلة مهمّة",
    description: "أسئلة في العقيدة والعبادة، وأجوبتها بالدليل من القرآن الكريم والسنة النبوية",
    searchHint: "ابحث عن سؤال، مثل: الدعاء",
    unit: { the: "السؤال", counted: "سؤالًا" },
  },
} satisfies Record<string, Book>;

export type BookSlug = keyof typeof BOOKS;
export const BOOK_SLUGS = Object.keys(BOOKS) as BookSlug[];

export type Block =
  | { kind: "virtue"; text: string }
  /** A verse or hadith, with where it comes from ("" when the file gives no source). */
  | { kind: "quote"; text: string; source: string }
  /** May hold **bold** words. The text is "" when the list has no line before it. */
  | { kind: "note"; text: string; items: string[] };

export type Chapter = { number: number; title: string; blocks: Block[] };

/** Without the ** around bold words. */
function plain(text: string) {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1");
}

/** Throws on any line it doesn't recognize, so a formatting slip is noticed instead of dropping text. */
function parse(file: string, markdown: string): Chapter[] {
  const chapters: Chapter[] = [];
  let quote: string | null = null; // a verse or hadith whose source line hasn't come yet

  markdown.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    const fail = (reason: string) => {
      throw new Error(`${file}, line ${index + 1}: ${reason}`);
    };

    const heading = line.match(/^## (\d+)\. (.+)$/);
    if (heading) {
      if (quote !== null) fail("the quote before this chapter has no source");
      const number = Number(heading[1]);
      if (number !== chapters.length + 1) fail(`expected chapter ${chapters.length + 1}`);
      chapters.push({ number, title: heading[2], blocks: [] });
      return;
    }

    const chapter = chapters.at(-1);
    if (!chapter) return; // the title and table of contents, which the site builds itself
    if (!line || line === ">" || line === "---" || line === "</div>" || /^<a id="p\d+"><\/a>$/.test(line)) return;

    // Separates two quotes in a row; the first may then have no source.
    if (line === "<!-- -->") {
      if (quote !== null) chapter.blocks.push({ kind: "quote", text: quote, source: "" });
      quote = null;
      return;
    }

    const source = line.match(/^> — \*(.+)\*$/);
    if (source) {
      if (quote === null) return fail("a source without a quote");
      chapter.blocks.push({ kind: "quote", text: quote, source: source[1] });
      quote = null;
      return;
    }
    if (line.startsWith("> ")) {
      if (quote !== null) fail("the quote before this line has no source");
      quote = line.slice(2);
      return;
    }
    if (quote !== null) fail("the quote before this line has no source");

    const virtue = line.match(/^(?:- )?\*\*([^*]+)\*\*$/);
    if (virtue) {
      chapter.blocks.push({ kind: "virtue", text: virtue[1] });
      return;
    }
    const text = line.replace(/^- /, "");
    if (/[*<>#[\]`]/.test(plain(text))) fail("unexpected formatting");
    const last = chapter.blocks.at(-1);
    if (line.startsWith("- ") && last?.kind === "note") last.items.push(text);
    // A point on its own, unless it introduces the points after it.
    else if (line.startsWith("- ") && !text.endsWith(":")) chapter.blocks.push({ kind: "note", text: "", items: [text] });
    else chapter.blocks.push({ kind: "note", text, items: [] });
  });

  if (quote !== null) throw new Error(`${file}: the last quote has no source`);
  return chapters;
}

const cache = new Map<BookSlug, Chapter[]>();

export function getChapters(book: BookSlug): Chapter[] {
  const cached = cache.get(book);
  if (cached) return cached;
  const { file } = BOOKS[book];
  const chapters = parse(file, readFileSync(path.join(process.cwd(), "content", file), "utf8"));
  // In development the file is read again each time, so edits show on refresh.
  if (process.env.NODE_ENV === "production") cache.set(book, chapters);
  return chapters;
}

/** One line under the title: what the deed earns, or else the explanation the chapter opens with. */
export function chapterSummary({ blocks }: Chapter) {
  const virtues = blocks.flatMap((block) => (block.kind === "virtue" ? [block.text] : []));
  if (virtues.length > 0) return virtues.join("، ");
  const [first, second] = blocks;
  if (first?.kind !== "note") return "";
  const opening = [first.text, ...first.items].filter(Boolean).join(" ");
  // "He said:" or "Two kinds:" says little without what comes next.
  return plain(opening.endsWith(":") && second ? `${opening} ${second.text}` : opening);
}

export function chapterText(chapter: Chapter) {
  const parts = chapter.blocks.map((block) => {
    if (block.kind === "quote") return `${block.text} ${block.source}`;
    return block.kind === "note" ? plain([block.text, ...block.items].join(" ")) : block.text;
  });
  return [chapter.title, ...parts].join(" ");
}
