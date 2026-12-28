import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

// "فضائل الأعمال": the text lives in content/fadail_alaamal.md, not in the database.
// To change it, edit that file and deploy.

export type FadailBlock =
  | { kind: "virtue"; text: string }
  | { kind: "hadith"; text: string; source: string }
  | { kind: "note"; label?: string; text: string; items: string[] };

export type FadailChapter = { number: number; title: string; blocks: FadailBlock[] };

const FILE = path.join(process.cwd(), "content", "fadail_alaamal.md");

/** Throws on any line it doesn't recognize, so a formatting slip is noticed instead of dropping text. */
function parse(markdown: string): FadailChapter[] {
  const chapters: FadailChapter[] = [];
  let quote: string | null = null; // a hadith whose source line hasn't come yet

  markdown.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    const fail = (reason: string) => {
      throw new Error(`fadail_alaamal.md, line ${index + 1}: ${reason}`);
    };

    const heading = line.match(/^## (\d+)\. (.+)$/);
    if (heading) {
      if (quote !== null) fail("the hadith before this chapter has no source");
      const number = Number(heading[1]);
      if (number !== chapters.length + 1) fail(`expected chapter ${chapters.length + 1}`);
      chapters.push({ number, title: heading[2], blocks: [] });
      return;
    }

    const chapter = chapters.at(-1);
    if (!chapter) return; // the title and table of contents, which the site builds itself
    if (!line || line === ">" || line === "---" || line === "<!-- -->" || line === "</div>" || /^<a id="p\d+"><\/a>$/.test(line)) return;

    const source = line.match(/^> — \*(.+)\*$/);
    if (source) {
      if (quote === null) return fail("a source without a hadith");
      chapter.blocks.push({ kind: "hadith", text: quote, source: source[1] });
      quote = null;
      return;
    }
    if (line.startsWith("> ")) {
      if (quote !== null) fail("the hadith before this line has no source");
      quote = line.slice(2);
      return;
    }
    if (quote !== null) fail("the hadith before this line has no source");

    const virtue = line.match(/^(?:- )?\*\*([^*]+)\*\*$/);
    if (virtue) {
      chapter.blocks.push({ kind: "virtue", text: virtue[1] });
      return;
    }
    if (line.startsWith("- ")) {
      const note = chapter.blocks.at(-1);
      if (note?.kind !== "note") return fail("a list without an introduction");
      note.items.push(line.slice(2));
      return;
    }
    const labelled = line.match(/^\*\*([^*]+):\*\* (.+)$/);
    const text = labelled ? labelled[2] : line;
    if (/[*<>#[\]`]/.test(text)) fail("unexpected formatting");
    chapter.blocks.push({ kind: "note", label: labelled?.[1], text, items: [] });
  });

  if (quote !== null) throw new Error("fadail_alaamal.md: the last hadith has no source");
  return chapters;
}

let cached: FadailChapter[] | undefined;

export function getFadail(): FadailChapter[] {
  if (cached) return cached;
  const chapters = parse(readFileSync(FILE, "utf8"));
  // In development the file is read again each time, so edits show on refresh.
  if (process.env.NODE_ENV === "production") cached = chapters;
  return chapters;
}

/** What the deed earns, in one line. */
export function fadailSummary(chapter: FadailChapter) {
  return chapter.blocks.flatMap((block) => (block.kind === "virtue" ? [block.text] : [])).join("، ");
}

export function fadailText(chapter: FadailChapter) {
  const parts = chapter.blocks.map((block) => {
    if (block.kind === "hadith") return `${block.text} ${block.source}`;
    return block.kind === "note" ? [block.label, block.text, ...block.items].filter(Boolean).join(" ") : block.text;
  });
  return [chapter.title, ...parts].join(" ");
}
