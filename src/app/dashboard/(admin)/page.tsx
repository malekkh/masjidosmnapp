import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, CalendarDays, ListChecks, PlayCircle } from "lucide-react";
import { getProfileWithRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function DashboardOverviewPage() {
  if (!(await getProfileWithRole("admin"))) redirect("/dashboard/login");

  const sql = await db();
  const [counts] = await sql<{ media: number; announcements: number; lessons: number; quizzes: number }[]>`
    select
      (select count(*)::int from media_items) as media,
      (select count(*)::int from announcements) as announcements,
      (select count(*)::int from weekly_lessons) as lessons,
      (select count(*)::int from quizzes) as quizzes
  `;
  const tiles = [
    { href: "/dashboard/media", label: "المرئيات", count: counts.media, icon: PlayCircle },
    { href: "/dashboard/announcements", label: "إعلانات المسجد", count: counts.announcements, icon: CalendarDays },
    { href: "/dashboard/schedule", label: "الدروس الأسبوعية", count: counts.lessons, icon: CalendarClock },
    { href: "/dashboard/quizzes", label: "الاختبارات", count: counts.quizzes, icon: ListChecks },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <p className="text-sm font-bold text-[var(--emerald)]">لوحة التحكم</p>
      <h1 className="mt-2 text-3xl font-black text-[var(--emerald-deep)]">مرحبًا بك في إدارة المسجد</h1>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map(({ href, label, count, icon: Icon }) => (
          <Link key={href} href={href} className="rounded-2xl bg-white p-6 transition-shadow hover:shadow-md">
            <Icon className="text-[var(--emerald)]" />
            <p className="mt-6 text-sm text-[var(--muted)]">{label}</p>
            <strong className="text-3xl text-[var(--emerald-deep)]">{count.toLocaleString("ar-LB")}</strong>
          </Link>
        ))}
      </div>
    </div>
  );
}
