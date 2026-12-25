import { CalendarDays, MapPin, UserRound } from "lucide-react";
import { formatAnnouncementDate } from "@/lib/format";
import type { Announcement } from "@/lib/types";

/** Date, speaker and place of an announcement. */
export default function AnnouncementMeta({ announcement, className = "" }: { announcement: Announcement; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--muted)] ${className}`}>
      <span className="flex items-center gap-1.5 font-bold text-[var(--emerald)]">
        <CalendarDays size={16} className="shrink-0" /> {formatAnnouncementDate(announcement.starts_at)}
      </span>
      {announcement.speaker && (
        <span className="flex items-center gap-1.5">
          <UserRound size={16} className="shrink-0" /> {announcement.speaker}
        </span>
      )}
      {announcement.location && (
        <span className="flex items-center gap-1.5">
          <MapPin size={16} className="shrink-0" /> {announcement.location}
        </span>
      )}
    </div>
  );
}
