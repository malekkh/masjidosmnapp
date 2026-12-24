import type { Metadata } from "next";
import { PlayCircle } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import MediaSectionBlock from "@/components/media/MediaSectionBlock";
import { getLatestMediaBySection, getMediaSections } from "@/lib/media";

export const metadata: Metadata = {
  title: "المرئيات | مسجد عثمان بن عفان",
  description: "المحاضرات والمجالس العلمية والخطب المنبرية في مسجد عثمان بن عفان - برقايل.",
};

export default async function MediaPage() {
  const [sections, latest] = await Promise.all([getMediaSections(), getLatestMediaBySection(8)]);

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-5 pt-12 lg:px-10">
        <SectionHeading
          as="h1"
          badge="المرئيات"
          icon={PlayCircle}
          title="مرئيات المسجد"
          description="شاهدوا المحاضرات والمجالس العلمية والخطب المنبرية مباشرةً من الموقع"
        />
      </div>
      <div className="space-y-16 pb-16 pt-4">
        {sections.map((section, index) => (
          <section key={section.id} className={index % 2 === 1 ? "border-y border-[var(--line)] bg-white py-14" : ""}>
            <div className="mx-auto max-w-7xl px-5 lg:px-10">
              <MediaSectionBlock section={section} items={latest.get(section.id) ?? []} />
            </div>
          </section>
        ))}
      </div>
      <SiteFooter />
    </main>
  );
}
