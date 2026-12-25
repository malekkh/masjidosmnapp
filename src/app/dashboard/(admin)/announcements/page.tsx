import { redirect } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { getCurrentProfile } from "@/lib/auth";
import { db } from "@/lib/db";
import { toDateTimeInput } from "@/lib/format";
import type { Announcement } from "@/lib/types";
import CreateAnnouncementForm from "@/components/CreateAnnouncementForm";
import AnnouncementItemForm from "@/components/AnnouncementItemForm";

export default async function AdminAnnouncementsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/dashboard/login");
  if (profile.role !== "admin") {
    return (
      <p className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-center font-bold text-red-600">
        إدارة الإعلانات متاحة للمسؤول فقط.
      </p>
    );
  }

  const sql = await db();
  const announcements = await sql<Announcement[]>`
    select a.*, i.id as image_id, i.width as image_width, i.height as image_height
    from announcements a
    left join announcement_images i on i.announcement_id = a.id
    order by a.starts_at desc
  `;

  const today = toDateTimeInput(new Date().toISOString()).slice(0, 10);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center gap-3">
        <CalendarDays className="text-[var(--emerald)]" size={32} />
        <div>
          <p className="text-sm font-bold text-[var(--emerald)]">
            إدارة المحتوى
          </p>
          <h1 className="text-3xl font-black text-[var(--emerald-deep)]">
            إعلانات المسجد
          </h1>
        </div>
      </div>

      <CreateAnnouncementForm />

      <div className="mt-8 space-y-5 pb-12">
        {announcements.map((announcement) => (
          <AnnouncementItemForm
            key={announcement.id}
            announcement={announcement}
            isOver={toDateTimeInput(announcement.starts_at).slice(0, 10) < today}
          />
        ))}
      </div>
    </div>
  );
}
