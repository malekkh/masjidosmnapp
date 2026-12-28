import ChapterPage, { chapterMetadata } from "@/components/books/ChapterPage";

type Props = { params: Promise<{ number: string }> };

export const generateMetadata = (props: Props) => chapterMetadata("fadail", props);

export default function FadailChapterPage({ params }: Props) {
  return <ChapterPage book="fadail" params={params} />;
}
