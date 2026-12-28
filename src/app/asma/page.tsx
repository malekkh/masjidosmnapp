import type { Metadata } from "next";
import { Star } from "lucide-react";
import BookPage from "@/components/books/BookPage";
import { BOOKS } from "@/lib/books";

export const metadata: Metadata = {
  title: `${BOOKS.asma.title} | مسجد عثمان بن عفان`,
  description: BOOKS.asma.description,
};

export default function AsmaPage() {
  return <BookPage book="asma" icon={Star} />;
}
