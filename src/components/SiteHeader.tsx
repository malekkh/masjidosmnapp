import Image from "next/image";
import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import HonorificSuffix from "@/components/HonorificSuffix";
import MobileMenu from "@/components/MobileMenu";
import NavLinks, { type NavLink } from "@/components/NavLinks";
import logo from "../../public/logo.jpg";

const navLinks: NavLink[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/media", label: "المرئيات" },
  { href: "/quran", label: "القرآن" },
  { href: "/adhkar", label: "أذكار" },
  { href: "/ibadah", label: "العبادات" },
  { href: "/fatawa", label: "الفتاوى" },
  { href: "/announcements", label: "الإعلانات" },
  { href: "/social", label: "تواصل معنا" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white shadow-sm">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl ring-1 ring-[var(--line)]">
            <Image src={logo} alt="شعار المسجد" fill sizes="48px" className="object-cover" priority />
          </span>
          <span className="min-w-0">
            <strong className="block truncate text-base font-bold text-[var(--emerald-deep)]">
              مسجد عثمان بن عفان
              <HonorificSuffix />
            </strong>
            <small className="text-xs text-[var(--muted)]">برقايل - عكار</small>
          </span>
        </Link>

        <NavLinks links={navLinks} />

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/fatawa"
            className="hidden items-center gap-2 rounded-lg bg-[var(--emerald)] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[var(--emerald-deep)] sm:flex"
          >
            <MessageCircleQuestion size={16} />
            اسأل عن دينك
          </Link>
          <MobileMenu links={navLinks} />
        </div>
      </div>
    </header>
  );
}
