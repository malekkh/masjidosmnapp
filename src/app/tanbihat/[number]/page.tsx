import ChapterPage, { chapterMetadata } from "@/components/books/ChapterPage";

type Props = { params: Promise<{ number: string }> };

export const generateMetadata = (props: Props) => chapterMetadata("tanbihat", props);

export default function TanbihatChapterPage({ params }: Props) {
  return <ChapterPage book="tanbihat" params={params} />;
}
