"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLink = { href: string; label: string };

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop navigation: pill links, with the current section highlighted. */
export default function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {links.map((link) => {
        const active = isActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium xl:px-3 transition-colors ${
              active
                ? "bg-[var(--tint)] text-[var(--emerald)]"
                : "text-[var(--muted)] hover:bg-[var(--tint-soft)] hover:text-[var(--emerald)]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
