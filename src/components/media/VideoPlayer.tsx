"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import VideoThumbnail from "@/components/media/VideoThumbnail";
import { PLATFORM_NAMES, videoEmbedUrl, videoPageUrl, type VideoSource } from "@/lib/video";

/**
 * Click-to-load player: shows a picture until the visitor presses play, then swaps in the platform's
 * embedded player. Keeps pages light and sends nothing to the platform for visitors who don't watch.
 * Videos that can't be embedded open on their own site instead.
 */
export default function VideoPlayer({ video, title }: { video: VideoSource; title: string }) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = videoEmbedUrl(video);

  // Instagram and X embeds are whole posts (header, caption), so they need more height than the video.
  const post = video.platform === "instagram" || video.platform === "x";
  const shape = post
    ? `mx-auto max-w-[420px] ${playing ? "h-[760px] max-h-[85vh]" : "aspect-[9/16] max-h-[85vh]"}`
    : video.is_vertical
      ? "mx-auto aspect-[9/16] max-h-[85vh] max-w-[420px]"
      : "aspect-video";

  const cover = (
    <>
      <VideoThumbnail
        video={video}
        preload
        iconSize={72}
        sizes="(min-width: 1024px) 800px, 100vw"
        className="opacity-90 transition-opacity group-hover:opacity-100"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
      <span className={`absolute inset-x-0 flex justify-center ${video.youtube_id ? "inset-y-0 items-center" : "bottom-8"}`}>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--emerald)] text-white shadow-2xl ring-8 ring-white/20 transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
          {embedUrl ? <Play size={30} className="translate-x-[2px] fill-current" /> : <ExternalLink size={28} />}
        </span>
      </span>
    </>
  );

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl shadow-xl ${post && playing ? "bg-white" : "bg-black"} ${shape}`}>
      {!embedUrl ? (
        <a
          href={videoPageUrl(video)}
          target="_blank"
          rel="noopener noreferrer"
          className="group absolute inset-0"
          aria-label={`مشاهدة على ${PLATFORM_NAMES[video.platform]}: ${title}`}
        >
          {cover}
        </a>
      ) : playing ? (
        <iframe
          src={embedUrl}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          // YouTube refuses to play embeds that send no referrer (error 153).
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full cursor-pointer"
          aria-label={`تشغيل: ${title}`}
        >
          {cover}
        </button>
      )}
    </div>
  );
}
