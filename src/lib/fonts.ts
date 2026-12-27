import { Amiri_Quran } from "next/font/google";

/** Quran script with the Uthmani marks; loaded only by the pages that use it. */
export const amiriQuran = Amiri_Quran({ variable: "--font-quran", weight: "400", subsets: ["arabic"], display: "swap" });
