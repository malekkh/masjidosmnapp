const MOSQUE_TIME_ZONE = "Asia/Beirut";

/** "١٢ ديسمبر ٢٠٢٦", in Lebanon's time zone so the server and the browser agree on the day. */
export function formatArabicDate(iso: string) {
  return new Intl.DateTimeFormat("ar-LB", { dateStyle: "long", timeZone: MOSQUE_TIME_ZONE }).format(new Date(iso));
}

/** Full date and time of an announcement, in Lebanon's time zone. */
export function formatAnnouncementDate(iso: string) {
  return new Intl.DateTimeFormat("ar-LB", { dateStyle: "full", timeStyle: "short", timeZone: MOSQUE_TIME_ZONE }).format(new Date(iso));
}

export function announcementImageUrl(imageId: string) {
  return `/api/announcement-images/${imageId}`;
}

/** An instant as Lebanon wall-clock time, in the format of a datetime-local input: "2027-01-09T18:30". */
export function toDateTimeInput(iso: string) {
  // The sv-SE locale formats as "2027-01-09 18:30".
  return new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "short", timeZone: MOSQUE_TIME_ZONE })
    .format(new Date(iso))
    .replace(" ", "T");
}

/**
 * The reverse: reads a datetime-local value as Lebanon wall-clock time, whatever time zone the
 * server runs in (UTC in production). Returns null if it isn't a valid date and time.
 */
export function parseDateTimeInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) return null;
  const asUtc = Date.parse(`${value}Z`);
  if (Number.isNaN(asUtc)) return null;

  const offsetAt = (time: number) => Date.parse(`${toDateTimeInput(new Date(time).toISOString())}Z`) - Math.floor(time / 60000) * 60000;
  // Second pass: the first guess can land on the other side of a daylight-saving change.
  const guess = asUtc - offsetAt(asUtc);
  return new Date(asUtc - offsetAt(guess));
}
