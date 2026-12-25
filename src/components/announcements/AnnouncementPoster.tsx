import Image from "next/image";
import { announcementImageUrl } from "@/lib/format";
import type { Announcement } from "@/lib/types";

/** The poster at its natural shape. Already resized on upload, so it skips the image optimizer. */
export default function AnnouncementPoster({ announcement, className, priority }: { announcement: Announcement; className?: string; priority?: boolean }) {
  if (!announcement.image_id) return null;
  return (
    <Image
      unoptimized
      priority={priority}
      src={announcementImageUrl(announcement.image_id)}
      alt={`ملصق إعلان: ${announcement.title}`}
      width={announcement.image_width ?? 1600}
      height={announcement.image_height ?? 1600}
      className={className}
    />
  );
}
