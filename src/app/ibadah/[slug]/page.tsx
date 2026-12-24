import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { db } from "@/lib/db";
import type { IbadahCategory, IbadahRuling } from "@/lib/types";

export default async function IbadahCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const sql = await db();
  const [currentCategory] = await sql<IbadahCategory[]>`
    select * from ibadah_categories where slug = ${slug}
  `;
  if (!currentCategory) notFound();

  const rulings = await sql<IbadahRuling[]>`
    select id, category_id, title, definition, question, answer, source_name, source_url, scholar, madhhab, verified, sort_order, created_at, updated_at
    from ibadah_rulings
    where category_id = ${currentCategory.id} and verified = true
    order by sort_order
  `;

  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-5 py-6">
        <Link href="/ibadah" className="text-sm font-bold text-[var(--emerald)]">← العودة إلى أحكام العبادات</Link>
        <h1 className="mt-8 text-3xl font-black text-[var(--emerald-deep)] sm:text-4xl">{currentCategory.name}</h1>

        {rulings.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-[var(--line)] p-10 text-center text-sm text-[var(--muted)]">
            لا توجد أحكام منشورة في هذا القسم حاليًا.
          </p>
        ) : (
          <div className="mt-8 space-y-3 pb-16">
            {rulings.map((ruling) => (
              <Link
                key={ruling.id}
                href={`/ibadah/${currentCategory.slug}/${ruling.id}`}
                className="group flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:border-[var(--emerald)]"
              >
                <span className="flex-1">
                  <strong className="block text-base font-bold text-[var(--emerald-deep)]">{ruling.title}</strong>
                </span>
                <ChevronLeft className="shrink-0 text-[var(--muted)] transition group-hover:text-[var(--emerald)]" size={18} />
              </Link>
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
