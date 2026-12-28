"use client";

import { useState } from "react";
import VideoThumbnail from "@/components/media/VideoThumbnail";
import type { MediaItem, MediaSection } from "@/lib/types";
import { isShortLink, parseVideoLink, PLATFORM_NAMES, videoPageUrl } from "@/lib/video";
import { formatDuration } from "@/lib/youtube";

const inputClass = "mt-2 w-full rounded-xl border border-[var(--line)] p-3 font-normal outline-none focus:border-[var(--emerald)]";
const labelClass = "text-sm font-bold text-[var(--emerald-deep)]";

type Props = { sections: MediaSection[]; item?: MediaItem; defaultSectionId?: string };

export default function MediaFields({ sections, item, defaultSectionId }: Props) {
  const [url, setUrl] = useState(item ? videoPageUrl(item) : "");
  const video = parseVideoLink(url);
  const short = isShortLink(url);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={`${labelClass} sm:col-span-2`}>
        رابط الفيديو <span className="font-normal text-[var(--muted)]">(يوتيوب، تيك توك، إنستغرام، فيسبوك، إكس أو أي موقع آخر)</span>
        <input
          required
          name="videoUrl"
          dir="ltr"
          inputMode="url"
          placeholder="https://..."
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          className={`${inputClass} text-left`}
        />
      </label>

      {url && (
        <div className="sm:col-span-2">
          {video ? (
            <div className="flex items-center gap-3 rounded-xl bg-[var(--tint-soft)] p-2">
              <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg">
                <VideoThumbnail video={video} sizes="128px" />
              </span>
              <span className="text-xs font-bold text-[var(--emerald)]">
                {short
                  ? "✓ رابط مشاركة: سيتم التعرّف على الفيديو عند الحفظ"
                  : video.platform === "other"
                    ? "سيُفتح هذا الرابط في موقعه الأصلي، ولن يُعرض داخل الموقع."
                    : `✓ تم التعرّف على الفيديو (${PLATFORM_NAMES[video.platform]})`}
              </span>
            </div>
          ) : (
            <p className="text-xs font-bold text-red-600">هذا ليس رابط فيديو صالحًا.</p>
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
