import type { CSSProperties } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  BookOpenText,
  CalendarDays,
  ChevronLeft,
  CircleDotDashed,
  CircleQuestionMark,
  HandHeart,
  Compass,
  HeartHandshake,
  Landmark,
  LayoutGrid,
  ListChecks,
  Megaphone,
  MoonStar,
  ShieldCheck,
  Sparkles,
  Star,
  TriangleAlert,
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

/** "color" is the card's own colour, for its icon and title. The "gold" card has a gold background. */
const services = [
  { title: "أذكار", detail: "حصن المسلم", icon: MoonStar, href: "/adhkar", color: "#4338ca" },
  { title: "أدعية من القرآن والسنة", detail: "أدعية مأثورة", icon: HandHeart, href: "/dhikr/duas", color: "#0f766e" },
  { title: "الرقية الشرعية", detail: "من الكتاب والسنة", icon: ShieldCheck, href: "/dhikr/ruqyah", color: "#15803d" },
  { title: "أحكام العبادات", detail: "أحكام فقهية موثّقة", icon: HeartHandshake, href: "/ibadah", color: "#be185d" },
  { title: "أسماء الله الحسنى", detail: "معانيها وأدلتها", icon: Star, href: "/asma", color: "#a16207" },
  { title: "فضائل الأعمال", detail: "أعمال وما ورد في فضلها", icon: Award, href: "/fadail", color: "#7e22ce" },
  { title: "المحرّمات والمنهيّات", detail: "تنبيهات من الكتاب والسنة", icon: TriangleAlert, href: "/tanbihat", color: "#b91c1c" },
  { title: "أسئلة مهمّة", detail: "أجوبتها من الكتاب والسنة", icon: CircleQuestionMark, href: "/asila", color: "#0369a1" },
  { title: "اختبر معلوماتك", detail: "أجب واعرف نتيجتك", icon: ListChecks, href: "/quiz", color: "#c2410c", wide: true },
  { title: "الدروس الأسبوعية", detail: "جدول الدروس والمحاضرات", icon: CalendarDays, href: "/announcements", color: "#d9a441", wide: true, featured: true },
  { title: "سبحة", detail: "عدّاد التسبيح", icon: CircleDotDashed, href: "/tasbih", color: "#4d7c0f" },
  { title: "قبلة", detail: "اتجاه الكعبة", icon: Compass, href: "/qibla", color: "#1d4ed8" },
  { title: "نبذة عن المسجد", detail: "تعرّف على المسجد", icon: Landmark, href: "/about", color: "#0a3b33", gold: true },
] as const;

/** Grid classes for each card. Below lg (3 a row) the "featured" one comes first and fills its row, and the
 * other 12 fill 4 rows. On large screens all sit 5 a row in order, and "wide" cards take two places. */
function serviceSpan(service: (typeof services)[number]) {
  if ("featured" in service) return "order-first col-span-3 lg:order-none lg:col-span-2";
  return "wide" in service ? "lg:col-span-2" : "";
}

const LATEST_PER_SECTION = 10;

export default async function Home() {
  const [important, sections, latest, stats] = await Promise.all([
    getImportantAnnouncement(),
    getMediaSections(),
    getLatestMediaBySection(LATEST_PER_SECTION),
    getSiteStats(),
  ]);

  const statTiles = sections.map((section) => ({
    label: section.name,
    value: stats.sectionCounts[section.slug] ?? 0,
    icon: mediaIcon(section.icon),
  }));

  return (
    <main className="min-h-screen">
      <SiteHeader />

      <Hero sections={sections} />

      <div className="space-y-16 pb-16 pt-14 md:space-y-20 md:pt-16">
        {/* The one important announcement, when there is one; the weekly lessons are a service card below. */}
        {important && (
          <section className="mx-auto max-w-7xl px-5 lg:px-10">
            <SectionHeading badge="آخر المستجدات" icon={Megaphone} title="إعلان مهم" href="/announcements" hrefLabel="كل الإعلانات" />
            <AnnouncementCard announcement={important} featured />
          </section>
        )}

        {/* Services */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading badge="خدمات المسجد" icon={LayoutGrid} title="كل ما تحتاجه في مكان واحد" />
          {/* The Quran, across the full width above the other services. */}
          <Link
            href="/quran"
            className="hero-pattern group mb-2.5 flex items-center gap-4 rounded-2xl border-2 border-[var(--amber)] p-4 text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg sm:mb-5 sm:gap-6 sm:p-7"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--amber)] text-[var(--emerald-deep)] sm:h-16 sm:w-16">
              <BookOpenText className="size-6 sm:size-8" />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-lg font-bold text-[var(--amber)] sm:text-2xl">القرآن الكريم وتفسيره</strong>
              <small className="mt-1 block text-xs leading-6 text-white/80 sm:text-base">اقرأ بالرسم العثماني، واضغط على الآية لقراءة تفسيرها الميسر</small>
            </span>
            <ChevronLeft className="shrink-0 text-white/70 transition-transform group-hover:-translate-x-1" size={22} />
          </Link>
          {/* 3 cards a row on phones and tablets (see serviceSpan), 5 on large screens. Phones show only icon and title. */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-5 lg:grid-cols-5">
            {services.map((service) => {
              const { title, detail, icon: Icon, href, color } = service;
              const featured = "featured" in service;
              const gold = "gold" in service;
              return (
                <Link
                  key={href}
                  href={href}
                  style={{ "--card": color } as CSSProperties}
                  className={`group flex items-center gap-2 rounded-2xl border p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:flex-col sm:gap-3 sm:p-5 sm:text-center ${serviceSpan(service)} ${
                    featured
                      ? "hero-pattern border-[var(--amber)] text-white"
                      : gold
                        ? "flex-col border-[var(--amber)] bg-gradient-to-b from-[#f3d48f] to-[var(--amber)] text-center"
                        : "flex-col border-[var(--line)] bg-white text-center"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors sm:h-12 sm:w-12 ${
                      featured
                        ? "bg-[var(--card)] text-[var(--emerald-deep)] group-hover:bg-white"
                        : gold
                          ? "bg-[var(--card)] text-[#f3d48f] group-hover:bg-white group-hover:text-[var(--card)]"
                          : "bg-[color-mix(in_srgb,var(--card)_12%,white)] text-[var(--card)] group-hover:bg-[var(--card)] group-hover:text-white"
                    }`}
                  >
                    <Icon className="size-[18px] sm:size-[22px]" />
                  </span>
                  <span className={featured ? "grow sm:grow-0" : ""}>
                    <strong className={`block font-bold text-[var(--card)] sm:text-base ${featured ? "text-sm" : "text-xs leading-5"}`}>{title}</strong>
                    <small className={`mt-1 text-xs ${featured ? "block text-white/80" : `hidden sm:block ${gold ? "text-[var(--card)]" : "text-[var(--muted)]"}`}`}>{detail}</small>
                  </span>
                  <ChevronLeft
                    size={16}
                    className={`transition-transform group-hover:-translate-x-1 ${featured ? "text-white/70" : `hidden sm:block ${gold ? "text-[var(--card)]" : "text-[var(--muted)]"}`}`}
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Media sections: titles grouped by section */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading highlight badge="مسارات الدعوة والعلم" icon={BookOpen} description="تصفّح تصنيفات المحتوى" href="/media" />
          <MediaSectionCards sections={sections} latest={latest} counts={stats.sectionCounts} />
        </section>

        {/* By the numbers */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading badge="بالأرقام" icon={Sparkles} title="عطاء المسجد العلمي" description="ما نُشر حتى اليوم على منصة المسجد" />
          <div className={`grid grid-cols-2 gap-3 sm:gap-5 ${statTiles.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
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
