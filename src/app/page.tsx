import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  BookOpenText,
  CalendarDays,
  ChevronLeft,
  CircleDotDashed,
  HandHeart,
  Compass,
  HeartHandshake,
  Landmark,
  LayoutGrid,
  Megaphone,
  MoonStar,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Hero from "@/components/Hero";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import AnnouncementCard from "@/components/announcements/AnnouncementCard";
import { mediaIcon } from "@/components/media/MediaIcon";
import MediaSectionCards from "@/components/media/MediaSectionCards";
import { getImportantAnnouncement } from "@/lib/announcements";
import { getLatestMediaBySection, getMediaSections, getSiteStats } from "@/lib/media";

const services = [
  { title: "أذكار", detail: "حصن المسلم", icon: MoonStar, href: "/adhkar" },
  { title: "أذكار من القرآن", detail: "أدعية القرآن الكريم", icon: BookOpenText, href: "/dhikr/quran" },
  { title: "أذكار من السنة", detail: "أدعية نبوية موثّقة", icon: HandHeart, href: "/dhikr/sunnah" },
  { title: "الرقية الشرعية", detail: "من الكتاب والسنة", icon: ShieldCheck, href: "/dhikr/ruqyah" },
  { title: "أحكام العبادات", detail: "أحكام فقهية موثّقة", icon: HeartHandshake, href: "/ibadah" },
  { title: "إعلانات المسجد", detail: "الدروس والفعاليات", icon: CalendarDays, href: "/announcements" },
  { title: "سبحة", detail: "عدّاد التسبيح", icon: CircleDotDashed, href: "/tasbih" },
  { title: "قبلة", detail: "اتجاه الكعبة", icon: Compass, href: "/qibla" },
  { title: "نبذة", detail: "تعرّف على المسجد", icon: Landmark, href: "/about" },
] as const;

const LATEST_PER_SECTION = 10;

export default async function Home() {
  const [important, sections, latest, stats] = await Promise.all([
    getImportantAnnouncement(),
    getMediaSections(),
    getLatestMediaBySection(LATEST_PER_SECTION),
    getSiteStats(),
  ]);

  const statTiles = [
    ...sections.map((section) => ({
      label: section.name,
      value: stats.sectionCounts[section.slug] ?? 0,
      icon: mediaIcon(section.icon),
    })),
    { label: "حكمًا فقهيًا موثّقًا", value: stats.rulings, icon: Scale },
  ];

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <Hero sections={sections} />

      <div className="space-y-16 pb-16 pt-14 md:space-y-20 md:pt-16">
        {/* The one important announcement, with a link to the weekly schedule (always shown) */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          {important ? (
            <>
              <SectionHeading badge="آخر المستجدات" icon={Megaphone} title="إعلان مهم" href="/announcements" hrefLabel="الجدول الأسبوعي للدروس" />
              <AnnouncementCard announcement={important} featured />
            </>
          ) : (
            <Link
              href="/announcements"
              className="mx-auto flex w-fit items-center gap-3 rounded-2xl border-2 border-[var(--amber)] bg-white px-6 py-4 font-bold text-[var(--emerald-deep)] shadow-sm transition-shadow hover:shadow-md"
            >
              <CalendarDays size={22} className="text-[var(--emerald)]" /> الجدول الأسبوعي للدروس <ArrowLeft size={17} />
            </Link>
          )}
        </section>

        {/* Services */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading badge="خدمات المسجد" icon={LayoutGrid} title="كل ما تحتاجه في مكان واحد" description="الأذكار والرقية والأحكام والإعلانات، والسبحة واتجاه القبلة" />
          {/* 9 cards: 2 a row on phones (the last one full width), 3 a row from tablets; side-by-side layout on large screens. */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
            {services.map(({ title, detail, icon: Icon, href }, index) => (
              <Link
                key={href}
                href={href}
                className={`group flex flex-col items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-5 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md lg:flex-row lg:gap-4 lg:text-right ${
                  index === services.length - 1 && services.length % 2 === 1 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--tint)] text-[var(--emerald)] transition-colors group-hover:bg-[var(--emerald)] group-hover:text-white">
                  <Icon size={22} />
                </span>
                <span className="lg:flex-1">
                  <strong className="block text-sm font-bold text-[var(--emerald-deep)] sm:text-base">{title}</strong>
                  <small className="mt-1 block text-xs text-[var(--muted)]">{detail}</small>
                </span>
                <ChevronLeft size={16} className="text-[var(--muted)] transition-transform group-hover:-translate-x-1" />
              </Link>
            ))}
          </div>
        </section>

        {/* Media sections: titles grouped by section */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading badge="مسارات الدعوة والعلم" icon={BookOpen} description="تصفّح تصنيفات المحتوى" href="/media" />
          <MediaSectionCards sections={sections} latest={latest} counts={stats.sectionCounts} />
        </section>

        {/* By the numbers */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading badge="بالأرقام" icon={Sparkles} title="عطاء المسجد العلمي" description="ما نُشر حتى اليوم على منصة المسجد" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {statTiles.map(({ label, value, icon: Icon }, index) => (
              <div
                key={label}
                className={`rounded-2xl border border-[var(--line)] bg-white p-5 text-center shadow-sm transition-shadow hover:shadow-md sm:p-6 ${
                  index === statTiles.length - 1 && statTiles.length % 2 === 1 ? "col-span-2 lg:col-span-1" : ""
                }`}
              >
                <Icon className="mx-auto mb-3 text-[var(--amber)]" size={26} />
                <div className="text-2xl font-bold text-[var(--emerald)] sm:text-3xl">{value.toLocaleString("ar-LB")}</div>
                <div className="mt-1 text-xs font-medium text-[var(--muted)] sm:text-sm">{label}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}
