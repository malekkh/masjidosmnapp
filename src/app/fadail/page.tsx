import type { Metadata } from "next";
import { Award } from "lucide-react";
import BookPage from "@/components/books/BookPage";
import { BOOKS } from "@/lib/books";

export const metadata: Metadata = {
  title: `${BOOKS.fadail.title} | مسجد عثمان بن عفان`,
  description: BOOKS.fadail.description,
};

export default function FadailPage() {
  return <BookPage book="fadail" icon={Award} />;
}
