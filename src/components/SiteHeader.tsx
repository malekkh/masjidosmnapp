import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import MobileMenu from "@/components/MobileMenu";
import NavLinks, { type NavLink } from "@/components/NavLinks";
import SiteLogo from "@/components/SiteLogo";

const navLinks: NavLink[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/media", label: "المرئيات" },
  { href: "/adhkar", label: "أذكار" },
  { href: "/ibadah", label: "العبادات" },
  { href: "/fatawa", label: "الفتاوى" },
  { href: "/announcements", label: "الإعلانات" },
  { href: "/about", label: "نبذة عن المسجد" },
  { href: "/social", label: "تواصل معنا" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white shadow-sm">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
        <Link href="/" className="min-w-0 shrink">
          <SiteLogo priority className="h-auto max-h-16 w-auto max-w-full" />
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
