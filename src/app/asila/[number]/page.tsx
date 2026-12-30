import ChapterPage, { chapterMetadata } from "@/components/books/ChapterPage";

type Props = { params: Promise<{ number: string }> };

export const generateMetadata = (props: Props) => chapterMetadata("asila", props);

export default function AsilaChapterPage({ params }: Props) {
  return <ChapterPage book="asila" params={params} />;
}
