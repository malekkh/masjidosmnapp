import Link from "next/link";
import { ExternalLink, MapPin, Share2 } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { FacebookIcon, InstagramIcon, SOCIAL_BRAND, TiktokIcon, WhatsappIcon, YoutubeIcon } from "@/components/icons/SocialIcons";
import { MOSQUE_MAPS_URL, SOCIAL_LINKS, type SocialPlatform } from "@/lib/constants";

const PLATFORM_META: Record<SocialPlatform, { label: string; Icon: (props: { size?: number; className?: string }) => React.JSX.Element }> = {
  whatsapp: { label: "واتساب", Icon: WhatsappIcon },
  facebook: { label: "فيسبوك", Icon: FacebookIcon },
  instagram: { label: "إنستغرام", Icon: InstagramIcon },
  youtube: { label: "يوتيوب", Icon: YoutubeIcon },
  tiktok: { label: "تيك توك", Icon: TiktokIcon },
};

export default function SocialPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 py-6">
        <Link href="/" className="text-sm font-bold text-[var(--emerald)]">
          ← العودة للرئيسية
        </Link>

        <div className="mt-8 text-center">
          <Share2 className="mx-auto text-[var(--emerald)]" size={40} />
          <h1 className="mt-4 text-4xl font-black text-[var(--emerald-deep)]">حسابات التواصل الاجتماعي</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">تابعوا مسجد عثمان بن عفان على منصاتنا الرسمية</p>
        </div>

        <a
          href={MOSQUE_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:border-[var(--amber)]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f5ecd9] text-[var(--amber)]">
            <MapPin size={22} />
          </span>
          <span className="flex-1">
            <strong className="block text-base text-[var(--emerald-deep)]">الموقع على الخرائط</strong>
          </span>
          <ExternalLink className="shrink-0 text-[var(--muted)]" size={18} />
        </a>

        <div className="mt-4 grid gap-4 pb-16 sm:grid-cols-2">
          {SOCIAL_LINKS.map((link) => {
            const { label, Icon } = PLATFORM_META[link.platform];
            const brand = SOCIAL_BRAND[link.platform];
            return (
              <a
                key={link.platform}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-white p-5 transition hover:border-[var(--emerald)]"
              >
                {brand ? (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm" style={brand.tile}>
                    <span className="flex" style={brand.icon}>
                      <Icon size={24} />
                    </span>
                  </span>
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e7f1eb] text-[var(--emerald)]">
                    <Icon size={22} />
                  </span>
                )}
                <span className="flex-1">
                  <strong className="block text-base text-[var(--emerald-deep)]">
                    {label}
                  </strong>
                </span>
                <ExternalLink className="shrink-0 text-[var(--muted)]" size={18} />
              </a>
            );
          })}
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
