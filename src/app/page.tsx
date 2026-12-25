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
import HonorificSuffix from "@/components/HonorificSuffix";
import SectionHeading from "@/components/SectionHeading";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import AnnouncementCard from "@/components/announcements/AnnouncementCard";
import { mediaIcon } from "@/components/media/MediaIcon";
import MediaSectionCards from "@/components/media/MediaSectionCards";
import { getImportantAnnouncement } from "@/lib/announcements";
import { getLatestMediaBySection, getMediaSections, getSiteStats } from "@/lib/media";

const services = [
  { title: "القرآن الكريم", detail: "تلاوة وتدبر بالمصحف", icon: BookOpen, href: "/quran" },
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
      <section className="hero-pattern relative flex min-h-[420px] items-center overflow-hidden text-white sm:min-h-[480px] md:min-h-[540px]">
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-black/15" />
        <div className="relative mx-auto w-full max-w-4xl px-5 py-16 text-center md:py-24">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-emerald-50 backdrop-blur sm:text-sm">
            <Sparkles size={15} className="text-[var(--amber)]" />
            السلام عليكم ورحمة الله وبركاته
          </p>
          <h1 className="text-4xl font-bold leading-[1.3] sm:text-5xl md:text-6xl">
            مسجد عثمان بن عفان
            <HonorificSuffix sizeClassName="text-[0.45em]" />
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-emerald-50/80 md:text-lg">
            منبرٌ للعلم والذكر في برقايل - عكار. تابعوا المحاضرات والمجالس العلمية وخطب الجمعة، واقرؤوا القرآن، واسألوا عن دينكم.
          </p>

          <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 p-2 shadow-2xl shadow-black/20 backdrop-blur-xl sm:rounded-[28px] sm:p-3">
            {sections.map((section) => {
              const Icon = mediaIcon(section.icon);
              return (
                <Link
                  key={section.id}
                  href={`/media/${section.slug}`}
                  className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white/10 px-4 py-3 text-sm font-medium transition-colors hover:bg-white hover:text-[var(--emerald-deep)] sm:rounded-2xl"
                >
                  <Icon size={17} />
                  {section.name}
                </Link>
              );
            })}
          </div>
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
          <SectionHeading badge="خدمات المسجد" icon={LayoutGrid} title="كل ما تحتاجه في مكان واحد" description="القرآن والأذكار والأحكام والفتاوى وإعلانات المسجد" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5">
            {services.map(({ title, detail, icon: Icon, href }, index) => (
              <Link
                key={href}
                href={href}
                className={`group flex flex-col items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-5 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  index === services.length - 1 ? "col-span-2 lg:col-span-1" : ""
                }`}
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
