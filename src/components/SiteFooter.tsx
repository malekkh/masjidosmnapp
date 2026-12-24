import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import HonorificSuffix from "@/components/HonorificSuffix";
import SocialLinks from "@/components/SocialLinks";
import { MOSQUE_LOCATION_NAME, MOSQUE_MAPS_URL } from "@/lib/constants";
import logo from "../../public/logo.jpg";

const footerLinks = [
  { href: "/media", label: "المرئيات" },
  { href: "/quran", label: "القرآن الكريم" },
  { href: "/ibadah", label: "أحكام العبادات" },
  { href: "/fatawa", label: "الفتاوى" },
  { href: "/announcements", label: "الإعلانات" },
];

export default function SiteFooter() {
  return (
    <footer className="relative bg-[var(--emerald-deep)] text-white">
      <div className="h-1.5 w-full bg-[var(--amber)]" />
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-10 lg:px-10">
        <div className="mb-8 flex flex-col items-center gap-5 text-center">
          <Link href="/" className="relative h-16 w-16 overflow-hidden rounded-2xl ring-2 ring-white/15">
            <Image src={logo} alt="شعار المسجد" fill sizes="64px" className="object-cover" />
          </Link>
          <div>
            <p className="text-lg font-bold">
              مسجد عثمان بن عفان
              <HonorificSuffix />
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-emerald-100/70">
              منبرٌ للعلم والذكر، نقرّب إليكم المحاضرات والمجالس العلمية وخطب الجمعة.
            </p>
          </div>
          <SocialLinks />
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-emerald-100/80">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-[var(--amber)]">
              {link.label}
            </Link>
          ))}
          <a
            href={MOSQUE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-[var(--amber)]"
          >
            <MapPin size={15} /> {MOSQUE_LOCATION_NAME}
          </a>
        </nav>

        <p className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-emerald-100/50">
          © {new Date().getFullYear()} مسجد عثمان بن عفان · {MOSQUE_LOCATION_NAME}
        </p>
      </div>
    </footer>
  );
}
