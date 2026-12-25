import type { Metadata } from "next";
import { PlayCircle } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import MediaSectionCards from "@/components/media/MediaSectionCards";
import { getLatestMediaBySection, getMediaSections, getSiteStats } from "@/lib/media";

export const metadata: Metadata = {
  title: "المرئيات | مسجد عثمان بن عفان",
  description: "المحاضرات والمجالس العلمية والخطب المنبرية في مسجد عثمان بن عفان - برقايل.",
};

export default async function MediaPage() {
  const [sections, latest, stats] = await Promise.all([
    getMediaSections(),
    getLatestMediaBySection(10),
    getSiteStats(),
  ]);

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 lg:px-10">
        <SectionHeading
          as="h1"
          badge="المرئيات"
          icon={PlayCircle}
          title="مرئيات المسجد"
          description="شاهدوا المحاضرات والمجالس العلمية والخطب المنبرية مباشرةً من الموقع"
        />
        <MediaSectionCards sections={sections} latest={latest} counts={stats.sectionCounts} />
      </div>
      <SiteFooter />
    </main>
  );
}
