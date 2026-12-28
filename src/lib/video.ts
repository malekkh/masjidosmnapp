import type { MediaItem } from "@/lib/types";
import { parseYouTubeId, youtubeEmbedUrl, youtubeThumbnailUrl, youtubeWatchUrl } from "@/lib/youtube";

// Videos from social platforms. Safe to import in client components.

export type VideoPlatform = "youtube" | "tiktok" | "instagram" | "facebook" | "x" | "other";

/** The columns of media_items that say which video it is. */
export type VideoSource = Pick<MediaItem, "platform" | "youtube_id" | "video_url" | "is_vertical">;

export const PLATFORM_NAMES: Record<VideoPlatform, string> = {
  youtube: "يوتيوب",
  tiktok: "تيك توك",
  instagram: "إنستغرام",
  facebook: "فيسبوك",
  x: "إكس",
  other: "الموقع الأصلي",
};

const MAX_URL_LENGTH = 2000;

function toUrl(input: string): URL | null {
  const value = input.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!url.hostname.includes(".") || url.username || url.password || url.port) return null;
    url.protocol = "https:";
    return url;
  } catch {
    return null;
  }
}

function isHost(url: URL, domain: string) {
  return url.hostname === domain || url.hostname.endsWith(`.${domain}`);
}

function external(platform: VideoPlatform, url: string, vertical: boolean): VideoSource {
  return { platform, youtube_id: null, video_url: url, is_vertical: vertical };
}

/** Links made by the apps' share buttons: they only redirect to the video's real address. */
export function isShortLink(input: string) {
  const url = toUrl(input);
  if (!url) return false;
  const path = url.pathname;
  return (
    ["vm.tiktok.com", "vt.tiktok.com", "fb.watch"].includes(url.hostname) ||
    (isHost(url, "tiktok.com") && path.startsWith("/t/")) ||
    (isHost(url, "facebook.com") && path.startsWith("/share/")) ||
    (isHost(url, "instagram.com") && path.startsWith("/share/"))
  );
}

/**
 * Recognizes a video link from any platform and reduces it to its plain address, without tracking
 * parameters. Links to other sites are accepted as "other". Returns null if it isn't a usable link.
 */
export function parseVideoLink(input: string): VideoSource | null {
  const youtubeId = parseYouTubeId(input);
  if (youtubeId) {
    return { platform: "youtube", youtube_id: youtubeId, video_url: null, is_vertical: /\/shorts\//.test(input) };
  }

  const url = toUrl(input);
  if (!url || url.href.length > MAX_URL_LENGTH) return null;
  const path = url.pathname;

  if (isHost(url, "tiktok.com")) {
    const [, user, id] = path.match(/^\/(@[^/]+)\/video\/(\d+)/) ?? [];
    const playerId = id ?? path.match(/^\/(?:player\/v1|embed(?:\/v2)?)\/(\d+)/)?.[1];
    if (playerId) return external("tiktok", `https://www.tiktok.com/${user ?? "@"}/video/${playerId}`, true);
  }

  if (isHost(url, "instagram.com")) {
    // Also /<user>/reel/<code>
    const [, kind, code] = path.match(/^\/(?:[^/]+\/)?(reels?|p|tv)\/([A-Za-z0-9_-]+)/) ?? [];
    if (code && !path.startsWith("/share/")) {
      return external("instagram", `https://www.instagram.com/${kind === "reels" ? "reel" : kind}/${code}/`, true);
    }
  }

  if (isHost(url, "facebook.com")) {
    const reel = path.match(/^\/reel\/(\d+)/)?.[1];
    if (reel) return external("facebook", `https://www.facebook.com/reel/${reel}/`, true);
    const watch = /^\/(watch\/?|video\.php)$/.test(path) ? url.searchParams.get("v") : null;
    const id = watch ?? path.match(/^\/[^/]+\/videos\/(?:[^/]+\/)?(\d+)/)?.[1];
    if (id && /^\d+$/.test(id)) return external("facebook", `https://www.facebook.com/watch/?v=${id}`, false);
  }

  if (isHost(url, "x.com") || isHost(url, "twitter.com")) {
    const [, user, id] = path.match(/^\/([^/]+(?:\/web)?)\/status\/(\d+)/) ?? [];
    if (id) return external("x", `https://x.com/${user}/status/${id}`, false);
  }

  // The home page of a site isn't a video; neither is a YouTube link without a video.
  if (path === "/" && !url.search) return null;
  if (isHost(url, "youtube.com") || url.hostname === "youtu.be") return null;
  return external("other", url.href, false);
}

/** The video's page on its own platform. */
export function videoPageUrl(video: VideoSource) {
  if (video.youtube_id) {
    return video.is_vertical ? `https://www.youtube.com/shorts/${video.youtube_id}` : youtubeWatchUrl(video.youtube_id);
  }
  return video.video_url ?? "";
}

/** The platform's embedded player, or null when the video can only be opened on its own site. */
export function videoEmbedUrl(video: VideoSource): string | null {
  if (video.youtube_id) return youtubeEmbedUrl(video.youtube_id, true);
  const url = video.video_url ?? "";
  switch (video.platform) {
    case "tiktok": {
      const id = url.match(/\/video\/(\d+)/)?.[1];
      return id ? `https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0` : null;
    }
    case "instagram":
      return `${url}embed/`;
    case "facebook":
      return `https://www.facebook.com/plugins/video.php?${new URLSearchParams({ href: url, show_text: "false", autoplay: "true" })}`;
    case "x": {
      const id = url.match(/\/status\/(\d+)/)?.[1];
      return id ? `https://platform.twitter.com/embed/Tweet.html?id=${id}&lang=ar` : null;
    }
    default:
      return null;
  }
}

/** Only YouTube has permanent public thumbnails; the others get a tile with the platform's icon. */
export function videoThumbnailUrl(video: VideoSource) {
  return video.youtube_id ? youtubeThumbnailUrl(video.youtube_id) : null;
}
