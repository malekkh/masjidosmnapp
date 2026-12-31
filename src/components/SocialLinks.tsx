import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsappIcon, YoutubeIcon } from "@/components/icons/SocialIcons";
import { SOCIAL_LINKS, type SocialPlatform } from "@/lib/constants";

const ICONS: Record<SocialPlatform, (props: { size?: number; className?: string }) => React.JSX.Element> = {
  whatsapp: WhatsappIcon,
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  youtube: YoutubeIcon,
  tiktok: TiktokIcon,
};

export default function SocialLinks() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {SOCIAL_LINKS.map((link) => {
        const Icon = ICONS[link.platform];
        return (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.platform}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-emerald-50 transition-colors hover:bg-[var(--amber)] hover:text-[var(--emerald-deep)]"
          >
            <Icon size={17} />
          </a>
        );
      })}
    </div>
  );
}
