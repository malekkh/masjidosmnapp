import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpenText, HandHeart, ShieldCheck, type LucideIcon } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getDhikrCollection, type DhikrItem } from "@/lib/dhikr";
import { amiriQuran } from "@/lib/fonts";

const ICONS: Record<string, LucideIcon> = { duas: HandHeart, ruqyah: ShieldCheck };

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getDhikrCollection((await params).slug);
  if (!collection) return {};
  return { title: `${collection.title} | مسجد عثمان بن عفان`, description: collection.description ?? undefined };
}

export default async function DhikrCollectionPage({ params }: Props) {
  const collection = await getDhikrCollection((await params).slug);
  if (!collection) notFound();
  const Icon = ICONS[collection.slug] ?? BookOpenText;
  const numbered = collection.sections.length > 1;

  return (
    <main className={`min-h-screen ${amiriQuran.variable}`}>
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-10">
        <Link href="/" className="text-sm font-bold text-[var(--emerald)]">
          ← العودة للرئيسية
        </Link>
        <header className="mb-10 mt-6 text-center">
          <Icon className="mx-auto text-[var(--emerald)]" size={40} />
          <h1 className="mt-4 text-3xl font-black text-[var(--emerald-deep)] sm:text-4xl">{collection.title}</h1>
          {collection.description && <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">{collection.description}</p>}
          <p className="mt-3 text-xs font-bold text-[var(--amber)]">{collection.count.toLocaleString("ar-LB")} مادة</p>
        </header>

        {numbered && (
          <nav aria-label="أقسام الصفحة" className="mb-10 flex flex-wrap justify-center gap-2">
            {collection.sections.map((section, index) => (
              <a
                key={section.id}
                href={`#section-${index + 1}`}
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--emerald-deep)] transition-colors hover:border-[var(--emerald)]"
              >
                {section.title}
              </a>
            ))}
          </nav>
        )}

        <div className="space-y-12">
          {collection.sections.map((section, index) => (
            <section key={section.id} id={`section-${index + 1}`} className="scroll-mt-24">
              {section.title && (
                <h2 className="mb-5 flex items-center gap-3 text-xl font-bold text-[var(--emerald-deep)] sm:text-2xl">
                  <span className="h-6 w-1.5 rounded-full bg-[var(--amber)]" aria-hidden />
                  {section.title}
                </h2>
              )}
              <ol className="space-y-4">
                {section.items.map((item) => (
                  <Item key={item.id} item={item} anchor={`${index + 1}-${item.position}`} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}

function Item({ item, anchor }: { item: DhikrItem; anchor: string }) {
  const quran = item.kind === "quran";
  const plain = item.kind === "text";
  return (
    <li id={`item-${anchor}`} className="scroll-mt-24 rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex gap-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-sm font-bold text-[var(--emerald)]">
          {item.position.toLocaleString("ar-LB")}
        </span>
        <div className="min-w-0 flex-1">
          {item.title && <h3 className="mb-2 text-base font-bold text-[var(--amber)]">{item.title}</h3>}
          <p
            className={
              quran
                ? "font-quran text-2xl leading-[2.3] text-[var(--emerald-deep)] sm:text-[1.7rem]"
                : plain
                  ? "text-base leading-8 text-[var(--emerald-deep)]"
                  : "text-lg leading-9 text-[var(--emerald-deep)]"
            }
          >
            {item.text}
          </p>
          {item.note && (
            <details className="mt-3 rounded-xl bg-[var(--tint-soft)] px-4 py-2 text-sm leading-7 text-[var(--muted)]">
              <summary className="cursor-pointer font-bold text-[var(--emerald)]">فائدة</summary>
              <p className="mt-2">{item.note}</p>
            </details>
          )}
        </div>
      </div>
      {!plain && (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
          <span className="text-xs font-medium text-[var(--muted)]">
            {item.reference}
            {item.repeat_count && item.repeat_count > 1 && (
              <span className="ms-2 rounded-full bg-[var(--tint)] px-2 py-0.5 font-bold text-[var(--emerald)]">
                التكرار: {item.repeat_count.toLocaleString("ar-LB")}
              </span>
            )}
          </span>
          <CopyButton text={item.reference ? `${item.text}\n${item.reference}` : item.text} />
        </div>
      )}
    </li>
  );
}
