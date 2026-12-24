/** "١٢ ديسمبر ٢٠٢٦", in Lebanon's time zone so the server and the browser agree on the day. */
export function formatArabicDate(iso: string) {
  return new Intl.DateTimeFormat("ar-LB", { dateStyle: "long", timeZone: "Asia/Beirut" }).format(new Date(iso));
}
