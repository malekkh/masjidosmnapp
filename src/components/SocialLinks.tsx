import { ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import type { SocialLink } from "@/lib/types";
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsappIcon, YoutubeIcon } from "@/components/icons/SocialIcons";

const ICONS: Record<string, (props: { size?: number; className?: string }) => React.JSX.Element> = {
  whatsapp: WhatsappIcon,
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  youtube: YoutubeIcon,
  tiktok: TiktokIcon,
};

export default async function SocialLinks() {
  const sql = await db();
  const links = await sql<SocialLink[]>`select * from social_links order by sort_order`;
  if (links.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {links.map((link) => {
        const Icon = ICONS[link.platform] ?? ExternalLink;
        return (
          <a
            key={link.id}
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
