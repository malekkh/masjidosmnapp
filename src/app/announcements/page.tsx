import type { Metadata } from "next";
import { Megaphone } from "lucide-react";
import AnnouncementList from "@/components/announcements/AnnouncementList";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getCurrentAnnouncements } from "@/lib/announcements";

export const metadata: Metadata = { title: "جدول مواعيد الدروس والمحاضرات الأسبوعية في المسجد | مسجد عثمان بن عفان" };

export default async function AnnouncementsPage() {
  const announcements = await getCurrentAnnouncements(20);

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-12">
        <SectionHeading as="h1" badge="آخر المستجدات" icon={Megaphone} title="جدول مواعيد الدروس والمحاضرات الأسبوعية في المسجد" description="الدروس والدورات والفعاليات" />
        {announcements.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--line)] p-10 text-center text-sm text-[var(--muted)]">
            لا توجد إعلانات منشورة حاليًا.
          </p>
        ) : (
          <AnnouncementList announcements={announcements} />
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
