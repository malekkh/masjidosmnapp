"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { MAX_IMAGE_BYTES, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { announcementImageUrl } from "@/lib/format";
import { shrinkImage } from "@/lib/shrink-image";
import type { Announcement } from "@/lib/types";

/** Poster upload with a preview of the chosen (or current) image. */
export default function PosterField({ announcement }: { announcement?: Announcement }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);

  // Free the previous preview when it is replaced or the form goes away.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  async function onImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    setError(null);
    setPreview(null);
    input.setCustomValidity("");
    if (!file) return;

    // Checked here too: the server rejects oversized requests before our action can explain why.
    if (file.size > MAX_IMAGE_BYTES) {
      setError("حجم الصورة أكبر من 8 ميغابايت. اختر صورة أصغر.");
      input.value = "";
      return;
    }

    let chosen = file;
    if (file.size > MAX_UPLOAD_BYTES) {
      input.setCustomValidity("جارٍ تجهيز الصورة، انتظر لحظة."); // blocks saving until it is ready
      try {
        chosen = await shrinkImage(file);
        if (input.files?.[0] !== file) return; // another image was chosen meanwhile
        const transfer = new DataTransfer();
        transfer.items.add(chosen);
        input.files = transfer.files;
      } catch {
        if (input.files?.[0] !== file) return;
        setError("تعذّرت قراءة الصورة. اختر صورة أخرى.");
        input.value = "";
        return;
      } finally {
        if (!input.files?.[0] || input.files[0] === chosen || input.files[0] === file) input.setCustomValidity("");
      }
    }
    setPreview(URL.createObjectURL(chosen));
  }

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
            onChange={onImageChange}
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
