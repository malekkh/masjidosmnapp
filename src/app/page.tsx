import Link from "next/link";
import {
  Award,
  BookOpen,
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
  Scale,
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

const services = [
  { title: "أذكار", detail: "حصن المسلم", icon: MoonStar, href: "/adhkar" },
  { title: "أدعية من القرآن والسنة", detail: "أدعية مأثورة", icon: HandHeart, href: "/dhikr/duas" },
  { title: "الرقية الشرعية", detail: "من الكتاب والسنة", icon: ShieldCheck, href: "/dhikr/ruqyah" },
  { title: "أحكام العبادات", detail: "أحكام فقهية موثّقة", icon: HeartHandshake, href: "/ibadah" },
  { title: "أسماء الله الحسنى", detail: "معانيها وأدلتها", icon: Star, href: "/asma" },
  { title: "فضائل الأعمال", detail: "أعمال وما ورد في فضلها", icon: Award, href: "/fadail" },
  { title: "المحرّمات والمنهيّات", detail: "تنبيهات من الكتاب والسنة", icon: TriangleAlert, href: "/tanbihat" },
  { title: "أسئلة مهمّة", detail: "أجوبتها من الكتاب والسنة", icon: CircleQuestionMark, href: "/asila" },
  { title: "اختبر معلوماتك", detail: "أجب واعرف نتيجتك", icon: ListChecks, href: "/quiz", wide: true },
  { title: "الدروس الأسبوعية", detail: "جدول الدروس والمحاضرات", icon: CalendarDays, href: "/announcements", wide: true, featured: true },
  { title: "سبحة", detail: "عدّاد التسبيح", icon: CircleDotDashed, href: "/tasbih" },
  { title: "قبلة", detail: "اتجاه الكعبة", icon: Compass, href: "/qibla" },
  { title: "نبذة", detail: "تعرّف على المسجد", icon: Landmark, href: "/about", gold: true },
] as const;

/** Grid classes for each card. "wide" cards take two places. Below lg (2 a row) the "featured" one comes
 * first, and an odd last card of the rest spans the row too. On large screens all sit 5 a row in order. */
const narrowCount = services.filter((service) => !("wide" in service)).length;
const lastNarrow = services.findLastIndex((service) => !("wide" in service));
function serviceSpan(service: (typeof services)[number], index: number) {
  if ("wide" in service) return "featured" in service ? "order-first col-span-2 lg:order-none" : "col-span-2";
  return index === lastNarrow && narrowCount % 2 === 1 ? "col-span-2 lg:col-span-1" : "";
}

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
        {/* The one important announcement, when there is one; the weekly lessons are a service card below. */}
        {important && (
          <section className="mx-auto max-w-7xl px-5 lg:px-10">
            <SectionHeading badge="آخر المستجدات" icon={Megaphone} title="إعلان مهم" href="/announcements" hrefLabel="كل الإعلانات" />
            <AnnouncementCard announcement={important} featured />
          </section>
        )}

        {/* Services */}
        <section className="mx-auto max-w-7xl px-5 lg:px-10">
          <SectionHeading badge="خدمات المسجد" icon={LayoutGrid} title="كل ما تحتاجه في مكان واحد" description="الأذكار والرقية والأحكام والدروس الأسبوعية، والسبحة واتجاه القبلة" />
          {/* 2 cards a row on phones and tablets (see serviceSpan), 5 on large screens. */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5">
            {services.map((service, index) => {
              const { title, detail, icon: Icon, href } = service;
              const featured = "featured" in service;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${serviceSpan(service, index)} ${
                    featured ? "hero-pattern border-[var(--amber)] text-white" : "border-[var(--line)] bg-white"
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      featured
                        ? "bg-[var(--amber)] text-[var(--emerald-deep)] group-hover:bg-white"
                        : "bg-[var(--tint)] text-[var(--emerald)] group-hover:bg-[var(--emerald)] group-hover:text-white"
                    }`}
                  >
                    <Icon size={22} />
                  </span>
                  <span>
                    <strong
                      className={`block text-sm font-bold sm:text-base ${
                        featured ? "text-white" : "gold" in service ? "text-[var(--amber)]" : "text-[var(--emerald-deep)]"
                      }`}
                    >
                      {title}
                    </strong>
                    <small className={`mt-1 block text-xs ${featured ? "text-[var(--amber)]" : "text-[var(--muted)]"}`}>{detail}</small>
                  </span>
                  <ChevronLeft
                    size={16}
                    className={`transition-transform group-hover:-translate-x-1 ${featured ? "text-white/70" : "text-[var(--muted)]"}`}
                  />
                </Link>
              );
            })}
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
