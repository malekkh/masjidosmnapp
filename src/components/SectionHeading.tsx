import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";

type Props = {
  badge: string;
  /** Shows the badge larger, on the green patterned background with a gold border. */
  highlight?: boolean;
  /** Optional: some sections show only the pill label. */
  title?: string;
  description?: string | null;
  icon?: LucideIcon;
  /** Shows a "view all" link beside the title (the heading then aligns to the side on wide screens). */
  href?: string;
  hrefLabel?: string;
  as?: "h1" | "h2";
};

/** Section title: a small pill label, a bold title and a muted subtitle. */
export default function SectionHeading({ badge, highlight = false, title, description, icon: Icon, href, hrefLabel = "عرض الكل", as: Tag = "h2" }: Props) {
  const content = (
    <>
      <span
        className={`mb-3 inline-flex items-center rounded-full font-bold ${
          highlight
            ? "hero-pattern gap-3 border border-[var(--amber)] px-6 py-3 text-lg text-[var(--amber)] shadow-md sm:px-8 sm:text-2xl"
            : "gap-2 bg-[var(--tint)] px-4 py-2 text-xs text-[var(--emerald)] sm:text-sm"
        }`}
      >
        {Icon && <Icon size={highlight ? 24 : 16} />}
        {badge}
      </span>
      {title && <Tag className="text-2xl font-bold text-[var(--gold-dark)] sm:text-3xl">{title}</Tag>}
      {description && <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">{description}</p>}
    </>
  );

  if (!href) {
    return <div className="mb-8 flex flex-col items-center text-center">{content}</div>;
  }

  return (
    <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
      <div className="flex flex-col items-center text-center sm:items-start sm:text-right">{content}</div>
      <Link
        href={href}
        className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--emerald)] transition-colors hover:text-[var(--emerald-deep)]"
      >
        {hrefLabel} <ArrowLeft size={16} />
      </Link>
    </div>
  );
}
