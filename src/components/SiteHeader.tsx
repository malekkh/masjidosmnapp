import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
import NavLinks, { type NavLink } from "@/components/NavLinks";
import SiteLogo from "@/components/SiteLogo";

const navLinks: NavLink[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/quran", label: "القرآن" },
  { href: "/media", label: "المرئيات" },
  { href: "/adhkar", label: "أذكار" },
  { href: "/ibadah", label: "العبادات" },
  { href: "/announcements", label: "الإعلانات" },
  { href: "/about", label: "نبذة عن المسجد" },
  { href: "/social", label: "تواصل معنا" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-white shadow-sm">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-10">
        <Link href="/" className="min-w-0 shrink">
          <SiteLogo preload className="h-auto max-h-16 w-auto max-w-full" />
        </Link>

        <NavLinks links={navLinks} />

        <MobileMenu links={navLinks} />
      </div>
    </header>
  );
}
