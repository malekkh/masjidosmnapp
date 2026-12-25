"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { isActive, type NavLink } from "@/components/NavLinks";

export default function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="shrink-0 lg:hidden">
      <button
        type="button"
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        onClick={() => setOpen((value) => !value)}
        className="rounded-xl border border-[var(--line)] p-2.5 text-[var(--emerald)]"
      >
        {open ? <X size={19} /> : <Menu size={19} />}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-black/20"
          />
          <nav
            id="mobile-menu-panel"
            className="absolute inset-x-5 top-[5.25rem] z-50 flex flex-col gap-1 rounded-2xl border border-[var(--line)] bg-white p-3 text-sm font-semibold text-[var(--muted)] shadow-xl"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={`rounded-xl px-4 py-3 hover:bg-[var(--tint)] hover:text-[var(--emerald-deep)] ${
                  isActive(pathname, link.href) ? "bg-[var(--tint)] text-[var(--emerald)]" : ""
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
