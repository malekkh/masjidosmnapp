import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";

type Props = {
  badge: string;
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
export default function SectionHeading({ badge, title, description, icon: Icon, href, hrefLabel = "عرض الكل", as: Tag = "h2" }: Props) {
  const content = (
    <>
      <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--tint)] px-4 py-2 text-xs font-bold text-[var(--emerald)] sm:text-sm">
        {Icon && <Icon size={16} />}
        {badge}
      </span>
      {title && <Tag className="text-2xl font-bold text-[var(--emerald-deep)] sm:text-3xl">{title}</Tag>}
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
