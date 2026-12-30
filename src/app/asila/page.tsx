import type { Metadata } from "next";
import { CircleQuestionMark } from "lucide-react";
import BookPage from "@/components/books/BookPage";
import { BOOKS } from "@/lib/books";

export const metadata: Metadata = {
  title: `${BOOKS.asila.title} | مسجد عثمان بن عفان`,
  description: BOOKS.asila.description,
};

export default function AsilaPage() {
  return <BookPage book="asila" icon={CircleQuestionMark} />;
}
