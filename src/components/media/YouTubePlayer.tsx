"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { youtubeEmbedUrl, youtubeThumbnailUrl } from "@/lib/youtube";

/**
 * Click-to-load YouTube player: shows the thumbnail until the visitor presses play, then swaps in
 * YouTube's embedded player. Keeps pages light (no iframe until needed) and sets no YouTube
 * cookies for visitors who don't watch.
 */
export default function YouTubePlayer({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-xl">
      {playing ? (
        <iframe
          src={youtubeEmbedUrl(videoId, true)}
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
          <Image
            src={youtubeThumbnailUrl(videoId)}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 800px, 100vw"
            className="object-cover opacity-90 transition-opacity group-hover:opacity-100"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--emerald)] text-white shadow-2xl ring-8 ring-white/20 transition-transform duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
              <Play size={30} className="translate-x-[2px] fill-current" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
