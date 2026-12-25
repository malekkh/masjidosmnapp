"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { MAX_IMAGE_BYTES } from "@/lib/constants";
import { announcementImageUrl } from "@/lib/format";
import type { Announcement } from "@/lib/types";

/** Poster upload with a preview of the chosen (or current) image. */
export default function PosterField({ announcement }: { announcement?: Announcement }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);

  // Free the previous preview when it is replaced or the form goes away.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const currentId = announcement?.image_id;
  const shown = preview ?? (currentId && !remove ? announcementImageUrl(currentId) : null);

  return (
    <div className="flex flex-wrap items-center gap-5 rounded-xl border border-dashed border-[var(--line)] bg-[var(--tint-soft)] p-4 sm:col-span-2">
      <span className="relative flex h-40 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white text-[var(--muted)]">
        {shown ? <Image unoptimized src={shown} alt="معاينة الصورة" fill className="object-contain" /> : <ImagePlus size={32} />}
      </span>
      <div className="min-w-0 flex-1 basis-56">
        <label className="block text-sm font-bold text-[var(--emerald-deep)]">
          صورة الإعلان <span className="font-normal text-[var(--muted)]">(اختيارية: JPG أو PNG أو WebP، حتى 8 ميغابايت)</span>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            className="mt-3 block w-full text-sm font-normal file:ml-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[var(--emerald)] file:px-4 file:py-2 file:text-sm file:font-bold file:text-white"
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Checked here too: the server rejects oversized requests before our action can explain why.
              const tooBig = Boolean(file && file.size > MAX_IMAGE_BYTES);
              setError(tooBig ? "حجم الصورة أكبر من 8 ميغابايت. اختر صورة أصغر." : null);
              if (tooBig) event.target.value = "";
              setPreview(file && !tooBig ? URL.createObjectURL(file) : null);
            }}
          />
        </label>
        {error && <p className="mt-2 text-sm font-bold text-red-600">{error}</p>}
        {currentId && !preview && (
          <label className="mt-3 flex items-center gap-2 text-sm text-red-600">
            <input type="checkbox" name="removeImage" checked={remove} onChange={(event) => setRemove(event.target.checked)} /> إزالة الصورة الحالية
          </label>
        )}
      </div>
    </div>
  );
}
