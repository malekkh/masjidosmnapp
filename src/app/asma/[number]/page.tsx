import ChapterPage, { chapterMetadata } from "@/components/books/ChapterPage";

type Props = { params: Promise<{ number: string }> };

export const generateMetadata = (props: Props) => chapterMetadata("asma", props);

export default function AsmaChapterPage({ params }: Props) {
  return <ChapterPage book="asma" params={params} />;
}
