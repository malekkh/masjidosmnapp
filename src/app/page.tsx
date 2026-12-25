import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  HeartHandshake,
  LayoutGrid,
  Megaphone,
  MessageCircleQuestion,
  MoonStar,
  Scale,
  Sparkles,
} from "lucide-react";
import HeroPhoto from "@/components/HeroPhoto";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SiteLogo from "@/components/SiteLogo";
import AnnouncementCard from "@/components/announcements/AnnouncementCard";
import { mediaIcon } from "@/components/media/MediaIcon";
import MediaSectionCards from "@/components/media/MediaSectionCards";
import { getImportantAnnouncement } from "@/lib/announcements";
import { getLatestMediaBySection, getMediaSections, getSiteStats } from "@/lib/media";

const services = [
  { title: "أذكار", detail: "حصن المسلم", icon: MoonStar, href: "/adhkar" },
  { title: "أحكام العبادات", detail: "أحكام فقهية موثّقة", icon: HeartHandshake, href: "/ibadah" },
  { title: "اسأل عن دينك", detail: "إجابات من أهل العلم", icon: MessageCircleQuestion, href: "/fatawa" },
  { title: "إعلانات المسجد", detail: "الدروس والفعاليات", icon: CalendarDays, href: "/announcements" },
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
    { label: "فتوى منشورة", value: stats.fatawa, icon: MessageCircleQuestion },
    { label: "حكمًا فقهيًا موثّقًا", value: stats.rulings, icon: Scale },
  ];

  return (
    <main className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="hero-light overflow-hidden border-b border-[var(--line)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-14 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,31rem)] lg:gap-16 lg:px-10 lg:py-16">
          <div className="text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-2 text-xs font-medium text-[var(--emerald)] shadow-sm sm:text-sm">
              <Sparkles size={15} className="text-[var(--amber)]" />
              السلام عليكم ورحمة الله وبركاته
            </p>
            <h1 className="mt-8 lg:mt-10">
              <SiteLogo preload sizes="(min-width: 1024px) 620px, 92vw" className="mx-auto h-auto w-full max-w-[38rem]" />
            </h1>
            <div className="mx-auto mt-8 flex max-w-xs items-center gap-3 text-[var(--amber)]" aria-hidden="true">
              <span className="h-px flex-1 bg-gradient-to-r from-[var(--amber)] to-transparent" />
              <span className="h-2 w-2 rotate-45 bg-[var(--amber)]" />
              <span className="h-px flex-1 bg-gradient-to-l from-[var(--amber)] to-transparent" />
            </div>
            <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[var(--muted)] md:text-lg md:leading-9">
           بوابتك إلى الدروس العلمية، والخطب المنبرية، وأخبار المسجد.
            </p>
            <div className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-3">
              {sections.map((section) => {
                const Icon = mediaIcon(section.icon);
                return (
                  <Link
                    key={section.id}
                    href={`/media/${section.slug}`}
                    className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[var(--emerald)] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-900/15 transition-colors hover:bg-[var(--emerald-deep)]"
                  >
                    <Icon size={17} className="text-[var(--amber)]" />
                    {section.name}
                  </Link>
                );
              })}
            </div>
          </div>
          <HeroPhoto />
        </div>
      </section>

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
          <SectionHeading badge="خدمات المسجد" icon={LayoutGrid} title="كل ما تحتاجه في مكان واحد" description="الأذكار والأحكام والفتاوى وإعلانات المسجد" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {services.map(({ title, detail, icon: Icon, href }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-5 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--tint)] text-[var(--emerald)] transition-colors group-hover:bg-[var(--emerald)] group-hover:text-white">
                  <Icon size={22} />
                </span>
                <span>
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
          <SectionHeading badge="المكتبة العلمية" icon={BookOpen} title="مسارات الدعوة والعلم" description="تصفّح تصنيفات المحتوى" href="/media" />
          <MediaSectionCards sections={sections} latest={latest} counts={stats.sectionCounts} />
        </section>

        {/* By the numbers */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading badge="بالأرقام" icon={Sparkles} title="عطاء المسجد العلمي" description="ما نُشر حتى اليوم على منصة المسجد" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
            {statTiles.map(({ label, value, icon: Icon }, index) => (
              <div
                key={label}
                className={`rounded-2xl border border-[var(--line)] bg-white p-5 text-center shadow-sm transition-shadow hover:shadow-md sm:p-6 ${
                  index === statTiles.length - 1 && statTiles.length % 2 === 1 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <Icon className="mx-auto mb-3 text-[var(--amber)]" size={26} />
                <div className="text-2xl font-bold text-[var(--emerald)] sm:text-3xl">{value.toLocaleString("ar-LB")}</div>
                <div className="mt-1 text-xs font-medium text-[var(--muted)] sm:text-sm">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Call to action */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="hero-pattern flex flex-col items-center gap-5 overflow-hidden rounded-3xl px-6 py-12 text-center text-white sm:px-12">
            <h2 className="text-2xl font-bold sm:text-3xl">عندك سؤال في أمور دينك؟</h2>
            <p className="max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base">
              أرسل سؤالك، ويجيب عنه مشايخ المسجد، وتُنشر الإجابات ليستفيد منها الجميع.
            </p>
            <Link
              href="/fatawa"
              className="flex items-center gap-2 rounded-xl bg-[var(--amber)] px-6 py-3 text-sm font-bold text-[var(--emerald-deep)] shadow-lg transition-transform hover:-translate-y-0.5"
            >
              اطرح سؤالك <ArrowLeft size={17} />
            </Link>
          </div>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}
