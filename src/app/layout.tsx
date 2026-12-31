import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import "./globals.css";

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "مسجد عثمان بن عفان رضي الله عنه | برقايل - عكار",
  description: "بوابتك إلى العلم النافع: محاضرات وخطب ومجالس علمية، وأذكار وأدعية ورقية شرعية، وأحكام العبادات، وجدول الدروس الأسبوعية، من مسجد عثمان بن عفان رضي الله عنه في برقايل - عكار.",
  // Shared links: the picture is opengraph-image.jpg beside this file.
  openGraph: { type: "website", locale: "ar_LB", siteName: "مسجد عثمان بن عفان رضي الله عنه" },
  twitter: { card: "summary_large_image" },
};

// Pages that need no data are prerendered. Once a day is enough to keep the year in the footer right.
export const revalidate = 86400;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth" className={`${alexandria.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
