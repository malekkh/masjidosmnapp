export const MOSQUE_NAME = "مسجد عثمان بن عفان";
export const MOSQUE_LOCATION_NAME = "برقايل - عكار - شمال لبنان";

// Berqayel (Berkail), Akkar Governorate, Lebanon
export const MOSQUE_COORDINATES = {
  latitude: 34.4775,
  longitude: 36.03389,
};

// Same official Google Maps link published on the mosque's own site
// (https://masjid-osman-bn-affan-berqayel.netlify.app/).
export const MOSQUE_MAPS_URL = "https://maps.google.com/?q=مسجد+عثمان+بن+عفان+برقايل+عكار";

/** The mosque's accounts, in display order. Kept here, not in the database, because the footer is on every page. */
export const SOCIAL_LINKS = [
  { platform: "whatsapp", url: "https://whatsapp.com/channel/0029VaxPnt835fM3uGevMV1R" },
  { platform: "facebook", url: "https://www.facebook.com/share/1H537z2u5D/" },
  { platform: "instagram", url: "https://www.instagram.com/masjid_osman_bn_affan" },
  { platform: "youtube", url: "https://youtube.com/@masjid_osman_bn_affan" },
  { platform: "tiktok", url: "https://www.tiktok.com/@masjid_osman_bn_affan" },
] as const;

export type SocialPlatform = (typeof SOCIAL_LINKS)[number]["platform"];

// Aladhan calculation method: 5 = Egyptian General Authority of Survey (Fajr 19.5°, Isha 17.5°)
// Used across Lebanon/Syria/Egypt — Aladhan has no dedicated Lebanese Dar al-Fatwa preset.
export const PRAYER_TIMES_METHOD = 5;

// Per-prayer minute offsets calibrated against the "tripoli_2021" timetable (Assalatu Noor app)
// to match local Tripoli/Akkar timings. Order: Imsak,Fajr,Sunrise,Dhuhr,Asr,Maghrib,Sunset,Isha,Midnight.
export const PRAYER_TIMES_TUNE = "0,8,1,3,1,5,0,3,0";

export const PRAYER_TIMES_SOURCE_NAME = "دار الفتوى اللبنانية";

/** Largest announcement poster an admin can choose. */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/**
 * Largest poster sent to the server; the browser shrinks bigger ones first (PosterField).
 * Vercel rejects requests over 4.5 MB, so keep this below that and serverActions.bodySizeLimit.
 */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
