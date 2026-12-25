import type { Metadata } from "next";
import { CalendarClock, Megaphone } from "lucide-react";
import AnnouncementList from "@/components/announcements/AnnouncementList";
import WeeklySchedule from "@/components/schedule/WeeklySchedule";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getUpcomingAnnouncements } from "@/lib/announcements";
import { getWeeklyLessons } from "@/lib/weekly-lessons";

export const metadata: Metadata = { title: "جدول مواعيد الدروس والمحاضرات الأسبوعية في المسجد | مسجد عثمان بن عفان" };

const emptyClass = "rounded-2xl border border-dashed border-[var(--line)] p-10 text-center text-sm text-[var(--muted)]";

export default async function AnnouncementsPage() {
  const [lessons, announcements] = await Promise.all([getWeeklyLessons(), getUpcomingAnnouncements()]);

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-6xl space-y-16 px-5 pb-16 pt-12">
        <section>
          <SectionHeading
            as="h1"
            badge="كل أسبوع"
            icon={CalendarClock}
            title="جدول مواعيد الدروس والمحاضرات الأسبوعية في المسجد"
          />
          {lessons.length === 0 ? <p className={emptyClass}>لم يُنشر الجدول الأسبوعي بعد.</p> : <WeeklySchedule lessons={lessons} />}
        </section>

        <section>
          <SectionHeading badge="آخر المستجدات" icon={Megaphone} title="الإعلانات القادمة" description="الدورات والفعاليات والمحاضرات الخاصة" />
          {announcements.length === 0 ? (
            <p className={emptyClass}>لا توجد إعلانات قادمة حاليًا.</p>
          ) : (
            <AnnouncementList announcements={announcements} />
          )}
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
