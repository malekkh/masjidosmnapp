import { UsersRound } from "lucide-react";
import { getProfileWithRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatArabicDate } from "@/lib/format";
import { CreateAdminForm, RemoveAdminButton } from "@/components/admin/AdminForms";

export default async function AdminsPage() {
  const me = await getProfileWithRole("admin");
  if (!me) {
    return <p className="mx-auto max-w-4xl rounded-2xl bg-white p-8 text-center font-bold text-red-600">هذه الصفحة متاحة للمسؤول فقط.</p>;
  }

  const sql = await db();
  const admins = await sql<{ id: string; full_name: string | null; email: string; created_at: string }[]>`
    select p.id, p.full_name, u.email, u.created_at
    from profiles p join users u on u.id = p.id
    where p.role = 'admin'
    order by u.created_at
  `;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center gap-3">
        <UsersRound className="text-[var(--emerald)]" size={32} />
        <div>
          <p className="text-sm font-bold text-[var(--emerald)]">إدارة الحسابات</p>
          <h1 className="text-3xl font-black text-[var(--emerald-deep)]">المسؤولون</h1>
        </div>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">للمسؤول صلاحية كاملة على لوحة التحكم: المرئيات والأدعية والإعلانات والجدول والمسؤولين.</p>

      <div className="mt-8">
        <CreateAdminForm />
      </div>

      <h2 className="mb-4 mt-10 text-xl font-bold text-[var(--emerald-deep)]">
        المسؤولون الحاليون <span className="text-sm text-[var(--muted)]">({admins.length.toLocaleString("ar-LB")})</span>
      </h2>
      <ul className="space-y-3 pb-12">
        {admins.map((admin) => (
          <li key={admin.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] font-bold text-[var(--emerald)]">
              {(admin.full_name ?? admin.email).trim().charAt(0)}
            </span>
            <span className="min-w-0 flex-1 basis-48">
              <strong className="block text-[var(--emerald-deep)]">
                {admin.full_name ?? "بدون اسم"}
                {admin.id === me.id && <span className="ms-2 rounded-full bg-[var(--tint)] px-2 py-0.5 text-xs text-[var(--emerald)]">أنت</span>}
              </strong>
              <span className="block truncate text-right text-xs text-[var(--muted)]" dir="ltr">
                {admin.email}
              </span>
              <span className="block text-xs text-[var(--muted)]">أُضيف في {formatArabicDate(admin.created_at)}</span>
            </span>
            {admin.id !== me.id && <RemoveAdminButton id={admin.id} name={admin.full_name ?? admin.email} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
