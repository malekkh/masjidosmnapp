import "server-only";
import sharp from "sharp";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";

const FORMATS = new Set(["jpeg", "png", "webp"]);

export type ProcessedImage = { data: Buffer; width: number; height: number };

/**
 * Turns an uploaded poster into a WebP that stays readable but loads fast. Re-encoding also
 * proves the file really is an image and drops metadata such as the photo's GPS position.
 */
export async function processAnnouncementImage(file: File): Promise<ProcessedImage | { error: string }> {
  if (file.size > MAX_UPLOAD_BYTES) return { error: "حجم الصورة أكبر من 4 ميغابايت." };

  const invalid = { error: "تعذّرت قراءة الصورة. استخدم صورة بصيغة JPG أو PNG أو WebP." };
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!format || !FORMATS.has(format)) return invalid;

    const { data, info } = await image
      .rotate() // apply the phone's orientation before metadata is dropped
      .resize({ width: 1600, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    return invalid;
  }
}
