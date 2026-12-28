import type { Metadata } from "next";
import { TriangleAlert } from "lucide-react";
import BookPage from "@/components/books/BookPage";
import { BOOKS } from "@/lib/books";

export const metadata: Metadata = {
  title: `${BOOKS.tanbihat.title} | مسجد عثمان بن عفان`,
  description: BOOKS.tanbihat.description,
};

export default function TanbihatPage() {
  return <BookPage book="tanbihat" icon={TriangleAlert} />;
}
