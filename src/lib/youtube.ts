// Helpers for YouTube videos. Only the 11-character video id is stored; everything else derives from it.

const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"]);

/**
 * Extracts the video id from any common YouTube link, or a bare id. Returns null if it isn't one.
 * Accepts: watch?v=, youtu.be/, /embed/, /shorts/, /live/, /v/ (with or without extra parameters).
 */
export function parseYouTubeId(input: string): string | null {
  const value = input.trim();
  if (ID_PATTERN.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value.startsWith("http") ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  let candidate: string | null = null;
  if (host === "youtu.be") {
    candidate = url.pathname.split("/")[1] ?? null;
  } else if (YOUTUBE_HOSTS.has(host)) {
    candidate = url.searchParams.get("v");
    if (!candidate) {
      const [, kind, id] = url.pathname.split("/");
      if (["embed", "shorts", "live", "v"].includes(kind)) candidate = id ?? null;
    }
  }
  return candidate && ID_PATTERN.test(candidate) ? candidate : null;
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

/** Privacy-enhanced embed: YouTube sets no tracking cookies until the visitor presses play. */
export function youtubeEmbedUrl(id: string, autoplay = false) {
  const params = new URLSearchParams({ rel: "0", modestbranding: "1", hl: "ar" });
  if (autoplay) params.set("autoplay", "1");
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

/** hqdefault (480×360) exists for every video; maxresdefault doesn't. */
export function youtubeThumbnailUrl(id: string) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/** "1:05:09" / "45:30" for display on cards. */
export function formatDuration(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/**
 * Parses what an admin types into the duration field: "1:05:09", "45:30", or plain minutes ("45").
 * Returns null for empty input, undefined for invalid input.
 */
export function parseDuration(input: string): number | null | undefined {
  const value = input.trim().replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  if (!value) return null;

  const parts = value.split(":");
  if (parts.length > 3 || !parts.every((p) => /^\d+$/.test(p))) return undefined;
  const numbers = parts.map(Number);
  if (numbers.length === 1) return numbers[0] > 0 ? numbers[0] * 60 : undefined; // plain minutes
  if (numbers.slice(1).some((n) => n > 59)) return undefined; // minutes/seconds after the first part

  const seconds = numbers.reduce((total, n) => total * 60 + n, 0); // h:m:s or m:s
  return seconds > 0 ? seconds : undefined;
}
