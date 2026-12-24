"use client";

import { useState } from "react";
import Image from "next/image";
import type { MediaItem, MediaSection } from "@/lib/types";
import { formatDuration, parseYouTubeId, youtubeThumbnailUrl, youtubeWatchUrl } from "@/lib/youtube";

const inputClass = "mt-2 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none focus:border-[var(--emerald)]";
const labelClass = "text-sm font-bold text-[var(--emerald-deep)]";

type Props = { sections: MediaSection[]; item?: MediaItem; defaultSectionId?: string };

export default function MediaFields({ sections, item, defaultSectionId }: Props) {
  const [url, setUrl] = useState(item ? youtubeWatchUrl(item.youtube_id) : "");
  const videoId = parseYouTubeId(url);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={`${labelClass} sm:col-span-2`}>
        رابط الفيديو على يوتيوب
        <input
          required
          name="youtubeUrl"
          dir="ltr"
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          className={`${inputClass} text-left`}
        />
      </label>

      {url && (
        <div className="sm:col-span-2">
          {videoId ? (
            <div className="flex items-center gap-3 rounded-xl bg-[var(--tint-soft)] p-2">
              <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg">
                <Image src={youtubeThumbnailUrl(videoId)} alt="" fill sizes="128px" className="object-cover" />
              </span>
              <span className="text-xs font-bold text-[var(--emerald)]">✓ تم التعرّف على الفيديو</span>
            </div>
          ) : (
            <p className="text-xs font-bold text-red-600">لم يتم التعرّف على رابط يوتيوب صالح.</p>
          )}
        </div>
      )}

      <label className={labelClass}>
        القسم
        <select required name="sectionId" defaultValue={item?.section_id ?? defaultSectionId ?? sections[0]?.id} className={inputClass}>
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.name}
            </option>
          ))}
        </select>
      </label>

      <label className={labelClass}>
        العنوان
        <input required minLength={3} maxLength={200} name="title" defaultValue={item?.title} className={inputClass} />
      </label>

      <label className={labelClass}>
        المحاضر / الخطيب
        <input name="speaker" defaultValue={item?.speaker ?? ""} className={inputClass} />
      </label>

      <label className={labelClass}>
        تاريخ الإلقاء
        <input type="date" name="recordedOn" defaultValue={item?.recorded_at?.slice(0, 10) ?? ""} className={inputClass} />
      </label>

      <label className={labelClass}>
        المدة <span className="font-normal text-[var(--muted)]">(دقائق، أو ساعة:دقيقة:ثانية)</span>
        <input
          name="duration"
          dir="ltr"
          placeholder="45 أو 1:05:30"
          defaultValue={item?.duration_seconds ? formatDuration(item.duration_seconds) : ""}
          className={`${inputClass} text-left`}
        />
      </label>

      <label className="flex items-center gap-2 self-end pb-3 text-sm font-bold text-[var(--emerald-deep)]">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? true} /> نشر للعامة
      </label>

      <label className={`${labelClass} sm:col-span-2`}>
        الوصف
        <textarea name="description" defaultValue={item?.description ?? ""} className={`${inputClass} h-28`} />
      </label>
    </div>
  );
}
