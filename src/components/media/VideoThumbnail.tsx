import Image from "next/image";
import { Clapperboard } from "lucide-react";
import { FacebookIcon, InstagramIcon, SOCIAL_BRAND, TiktokIcon } from "@/components/icons/SocialIcons";
import { videoThumbnailUrl, type VideoPlatform, type VideoSource } from "@/lib/video";

function PlatformIcon({ platform, size }: { platform: VideoPlatform; size: number }) {
  if (platform === "tiktok") return <TiktokIcon size={size} />;
  if (platform === "instagram") return <InstagramIcon size={size} />;
  if (platform === "facebook") return <FacebookIcon size={size} />;
  if (platform === "x") return <span style={{ fontSize: size * 0.8 }} className="font-bold leading-none">𝕏</span>;
  return <Clapperboard size={size} />;
}

type Props = { video: VideoSource; sizes: string; iconSize?: number; preload?: boolean; className?: string };

/** Fills its (relative) parent with the video's picture, or a tile in the platform's color. */
export default function VideoThumbnail({ video, sizes, iconSize = 28, preload, className = "" }: Props) {
  const src = videoThumbnailUrl(video);
  if (src) return <Image src={src} alt="" fill preload={preload} sizes={sizes} className={`object-cover ${className}`} />;
  const tile = SOCIAL_BRAND[video.platform]?.tile ?? { background: video.platform === "x" ? "#000" : "var(--emerald-deep)" };
  return (
    <span style={tile} className={`absolute inset-0 flex items-center justify-center text-white ${className}`}>
      <PlatformIcon platform={video.platform} size={iconSize} />
    </span>
  );
}
