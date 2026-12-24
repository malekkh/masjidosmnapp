import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import "./globals.css";

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  title: "مسجد عثمان بن عفان رضي الله عنه | برقايل - عكار",
  description: "المحاضرات والمجالس العلمية والخطب، القرآن الكريم، الأذكار، والفتاوى لمسجد عثمان بن عفان رضي الله عنه في برقايل - عكار.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth" className={`${alexandria.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
