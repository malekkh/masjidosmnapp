import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, SearchX } from "lucide-react";
import MediaTitleLink from "@/components/media/MediaTitleLink";
import SearchBar from "@/components/SearchBar";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Skeleton from "@/components/Skeleton";
import { BOOK_SLUGS, BOOKS } from "@/lib/books";
import { amiriQuran } from "@/lib/fonts";
import { getMediaSections } from "@/lib/media";
import { searchQuran } from "@/lib/quran";
import { formatAnnouncementWhen, formatLessonTime, WEEKDAYS } from "@/lib/schedule";
import {
  SEARCH_LIMIT,
  searchAbout,
  searchAdhkar,
  searchAnnouncements,
  searchBook,
  searchDhikr,
  searchLessons,
  searchMedia,
  searchQuizzes,
  searchRulings,
  searchWords,
} from "@/lib/search";

export const metadata: Metadata = { title: "البحث | مسجد عثمان بن عفان", robots: { index: false } };

type Props = { searchParams: Promise<{ q?: string | string[]; section?: string | string[] }> };

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = first(params.q).trim();
  const section = first(params.section);
  const words = searchWords(query);
  const sections = await getMediaSections();

  return (
    <main className={`flex min-h-screen flex-col ${amiriQuran.variable}`}>
      <SiteHeader />
      <div className="mx-auto w-full max-w-4xl flex-1 px-5 pb-16 pt-10">
        <h1 className="mb-6 text-center text-3xl font-bold text-[var(--emerald-deep)]">البحث في الموقع</h1>
        {/* Keyed so the fields follow the address when going back and forward. */}
        <SearchBar key={`bar|${query}|${section}`} sections={sections} defaultQuery={query} defaultSection={section} />

        {words.length === 0 ? (
          <p className="mt-10 text-center text-sm text-[var(--muted)]">اكتب كلمة من حرفين على الأقل للبحث في القرآن الكريم والمرئيات والأحكام والأذكار وأسماء الله الحسنى وفضائل الأعمال والتنبيهات والأسئلة والاختبارات والإعلانات ونبذة المسجد.</p>
        ) : (
          <Suspense key={`results|${query}|${section}`} fallback={<ResultsSkeleton />}>
            <Results query={query} words={words} section={section} />
          </Suspense>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}

async function Results({ query, words, section }: { query: string; words: string[]; section: string }) {
  const sections = await getMediaSections();
  const mediaSection = sections.find(({ slug }) => section === `media.${slug}`);
  const known = mediaSection || ["quran", "rulings", "adhkar", ...BOOK_SLUGS, "quiz", "announcements", "about"].includes(section);
  const wants = (kind: string) => !known || section === kind;

  const [media, rulings, announcements, lessons, dhikr, quizzes] = await Promise.all([
    !known || mediaSection ? searchMedia(words, mediaSection?.id) : [],
    wants("rulings") ? searchRulings(words) : [],
    wants("announcements") ? searchAnnouncements(words) : [],
    wants("announcements") ? searchLessons(words) : [],
    wants("adhkar") ? searchDhikr(words) : [],
    wants("quiz") ? searchQuizzes(words) : [],
  ]);
  const quran = wants("quran") ? searchQuran(words, section === "quran" ? SEARCH_LIMIT : 5) : { count: 0, ayahs: [] };
  const about = wants("about") ? searchAbout(words) : null;
  const books = BOOK_SLUGS.map((slug) => ({ slug, chapters: wants(slug) ? searchBook(slug, words) : [] })).filter(({ chapters }) => chapters.length > 0);
  const found = Boolean(about) || quran.count + books.length + media.length + rulings.length + announcements.length + lessons.length + dhikr.length + quizzes.length > 0;

  return (
    <div className="mt-10 space-y-10">
      {quran.count > 0 && (
        <Group title="القرآن الكريم" count={quran.count}>
          {quran.ayahs.map(({ surah, ayah, name, text }) => (
            <Row
              key={`${surah}:${ayah}`}
              href={`/quran/${surah}#ayah-${ayah}`}
              title={`سورة ${name}، الآية ${ayah.toLocaleString("ar-LB")}`}
              detail={<span className="font-quran text-lg leading-[2.2] text-[var(--emerald-deep)]">{text}</span>}
            />
          ))}
          {quran.count > quran.ayahs.length &&
            (section === "quran" ? (
              <p className="px-2 text-xs text-[var(--muted)]">تظهر أول {SEARCH_LIMIT.toLocaleString("ar-LB")} آية. أضف كلمة أخرى لتضييق البحث.</p>
            ) : (
              <Link href={`/search?q=${encodeURIComponent(query)}&section=quran`} className="inline-block px-2 text-sm font-bold text-[var(--emerald)] hover:underline">
                المزيد من الآيات ←
              </Link>
            ))}
        </Group>
      )}
      {lessons.length > 0 && (
        <Group title="الدروس الأسبوعية" count={lessons.length}>
          {lessons.map((lesson) => (
            <Row
              key={lesson.id}
              href="/announcements"
              title={lesson.title}
              detail={`${WEEKDAYS.find((day) => day.value === lesson.day_of_week)?.label} - ${formatLessonTime(lesson)}`}
            />
          ))}
        </Group>
      )}
      {announcements.length > 0 && (
        <Group title="الإعلانات" count={announcements.length}>
          {announcements.map((item) => (
            <Row key={item.id} href={`/announcements/${item.id}`} title={item.title} detail={formatAnnouncementWhen(item)} />
          ))}
        </Group>
      )}
      {media.length > 0 && (
        <Group title="المرئيات" count={media.length}>
          {media.map((item) => {
            const itemSection = sections.find(({ id }) => id === item.section_id);
            return itemSection && <MediaTitleLink key={item.id} item={item} section={itemSection} detailed />;
          })}
        </Group>
      )}
      {rulings.length > 0 && (
        <Group title="أحكام العبادات" count={rulings.length}>
          {rulings.map((ruling) => (
            <Row key={ruling.id} href={`/ibadah/${ruling.category_slug}/${ruling.id}`} title={ruling.title} detail={ruling.category_name} />
          ))}
        </Group>
      )}
      {books.map(({ slug, chapters }) => (
        <Group key={slug} title={BOOKS[slug].title} count={chapters.length}>
          {chapters.map((chapter) => (
            <Row key={chapter.number} href={`/${slug}/${chapter.number}`} title={chapter.title} detail={chapter.summary} />
          ))}
        </Group>
      ))}
      {quizzes.length > 0 && (
        <Group title="اختبر معلوماتك" count={quizzes.length}>
          {quizzes.map((quiz) => (
            <Row key={quiz.id} href={`/quiz/${quiz.id}`} title={quiz.title} detail={quiz.description ?? undefined} />
          ))}
        </Group>
      )}
      {dhikr.length > 0 && (
        <Group title="الأدعية والرقية" count={dhikr.length}>
          {dhikr.map((item) => (
            <Row
              key={item.id}
              href={`/dhikr/${item.slug}#item-${item.section_index}-${item.position}`}
              title={item.text.length > 90 ? `${item.text.slice(0, 90)}…` : item.text}
              detail={item.collection}
            />
          ))}
        </Group>
      )}
      {about && (
        <Group title="نبذة عن المسجد" count={1}>
          <Row href="/about" title="نبذة عن المسجد" detail={about} />
        </Group>
      )}
      {wants("adhkar") ? (
        // Separate: adhkar come from an outside service that can be slow, so the rest shows first.
        <Suspense fallback={<Skeleton className="h-20" />}>
          <AdhkarResults query={query} words={words} foundOthers={found} />
        </Suspense>
      ) : (
        !found && <NoResults query={query} />
      )}
    </div>
  );
}

async function AdhkarResults({ query, words, foundOthers }: { query: string; words: string[]; foundOthers: boolean }) {
  const categories = await searchAdhkar(words);
  if (categories.length === 0) return foundOthers ? null : <NoResults query={query} />;
  return (
    <Group title="الأذكار" count={categories.length}>
      {categories.map((category) => (
        <Row key={category.id} href={`/adhkar/${category.id}`} title={category.title} />
      ))}
    </Group>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-[var(--emerald-deep)]">
        {title}
        <span className="rounded-full bg-[var(--tint)] px-3 py-1 text-xs text-[var(--emerald)]">
          {count === SEARCH_LIMIT ? `أول ${count.toLocaleString("ar-LB")} نتيجة` : count.toLocaleString("ar-LB")}
        </span>
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ href, title, detail }: { href: string; title: string; detail?: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <span className="min-w-0 flex-1">
        <strong className="block break-words text-sm leading-7 text-[var(--emerald-deep)] group-hover:text-[var(--emerald)] sm:text-base">{title}</strong>
        {detail && <small className="line-clamp-2 text-xs leading-6 text-[var(--muted)]">{detail}</small>}
      </span>
      <ChevronLeft size={18} className="shrink-0 text-[var(--muted)]" />
    </Link>
  );
}

function NoResults({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--line)] px-6 py-14 text-center">
      <SearchX size={34} className="text-[var(--emerald)] opacity-60" />
      <p className="break-words text-sm text-[var(--muted)]">لا توجد نتائج لـ «{query}». جرّب كلمة أخرى أو اختر «كل الأقسام».</p>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-10 space-y-3">
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
    </div>
  );
}
