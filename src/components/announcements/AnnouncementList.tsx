import AnnouncementCard from "@/components/announcements/AnnouncementCard";
import type { Announcement } from "@/lib/types";

/** The first announcement large, the rest as smaller cards below it. */
export default function AnnouncementList({ announcements }: { announcements: Announcement[] }) {
  const [first, ...rest] = announcements;
  if (!first) return null;
  return (
    <div className="space-y-5">
      <AnnouncementCard announcement={first} featured />
      {rest.length > 0 && (
        <div className={`grid gap-4 ${rest.length > 1 ? "md:grid-cols-2" : ""}`}>
          {rest.map((announcement) => (
            <AnnouncementCard key={announcement.id} announcement={announcement} />
          ))}
        </div>
      )}
    </div>
  );
}
