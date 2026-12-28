import "server-only";
import { isShortLink, parseVideoLink, type VideoSource } from "@/lib/video";

const MAX_REDIRECTS = 5;

/**
 * Like parseVideoLink, but first follows the short links the apps' share buttons make.
 * Only addresses isShortLink accepts are ever requested, so an admin can't make the server fetch other hosts.
 */
export async function resolveVideoLink(input: string): Promise<VideoSource | null> {
  let link = input.trim();
  if (link && !/^https?:\/\//i.test(link) && isShortLink(link)) link = `https://${link}`;

  const signal = AbortSignal.timeout(8000);
  try {
    for (let i = 0; i < MAX_REDIRECTS && isShortLink(link); i++) {
      const url = new URL(link);
      url.protocol = "https:";
      const response = await fetch(url, { redirect: "manual", cache: "no-store", signal, headers: { "User-Agent": "Mozilla/5.0" } });
      await response.body?.cancel();
      const location = response.headers.get("location");
      if (!location) break;
      const next = new URL(location, url).href;
      const video = parseVideoLink(next);
      // A deleted video redirects to the platform's home page: keep the link as it was.
      if (!isShortLink(next) && (!video || video.platform === "other")) break;
      link = next;
    }
  } catch {
    // Unreachable or too slow: the link is still saved, and opens on its own site.
  }
  return parseVideoLink(link);
}
