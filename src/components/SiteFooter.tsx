import Link from "next/link";
import { MapPin } from "lucide-react";
import SiteLogo from "@/components/SiteLogo";
import SocialLinks from "@/components/SocialLinks";
import { MOSQUE_LOCATION_NAME, MOSQUE_MAPS_URL } from "@/lib/constants";

export default function SiteFooter() {
  return (
    <footer className="relative bg-[var(--emerald-deep)] text-white">
      <div className="h-1.5 w-full bg-[var(--amber)]" />
      <div className="mx-auto max-w-7xl px-5 pb-6 pt-10 lg:px-10">
        <div className="mb-8 flex flex-col items-center gap-5 text-center">
          <Link href="/" className="rounded-2xl bg-white px-5 py-3">
            <SiteLogo className="h-auto w-64 max-w-full sm:w-72" />
          </Link>
          <div>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-emerald-100/70">
              منبرٌ للعلم والذكر، يجمع لكم كل ما ينفعكم في دينكم وأخبار مسجدكم
            </p>
          </div>
          <SocialLinks />
        </div>

        <div className="flex justify-center text-sm text-emerald-100/80">
          <a
            href={MOSQUE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-[var(--amber)]"
          >
            <MapPin size={15} /> {MOSQUE_LOCATION_NAME}
          </a>
        </div>

        <p className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-emerald-100/50">
          © {new Date().getFullYear()} مسجد عثمان بن عفان · {MOSQUE_LOCATION_NAME}
        </p>
      </div>
    </footer>
  );
}
