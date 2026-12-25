import { Scheherazade_New } from "next/font/google";

// Used for the "رضي الله عنه" ligature glyph (U+FD41) — same font family
// used for it on the mosque's own site, since not all Arabic fonts include this glyph.
export const scheherazadeNew = Scheherazade_New({
  weight: "700",
  subsets: ["arabic"],
  variable: "--font-scheherazade-new",
});
