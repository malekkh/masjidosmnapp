export type UserRole = "admin" | "sheikh" | "visitor";

export type Profile = {
  id: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
};

export type SocialLink = {
  id: string;
  platform: string;
  url: string;
  sort_order: number;
  created_at: string;
};

export type Announcement = {
  id: string;
  title: string;
  description: string | null;
  speaker: string | null;
  starts_at: string;
  location: string | null;
  published: boolean;
  /** Shown on the homepage as "إعلان مهم"; at most one announcement has it. */
  is_important: boolean;
  /** How the time is shown: the clock time of starts_at, after a prayer, or the date only. */
  time_mode: AnnouncementTimeMode;
  /** Set only when time_mode is "after_prayer". */
  after_prayer: Prayer | null;
  created_by: string;
  created_at: string;
  /** Poster, joined from announcement_images; null when there is none. */
  image_id: string | null;
  image_width: number | null;
  image_height: number | null;
};

export type Prayer = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

/** A lesson that repeats every week. Exactly one of after_prayer and start_time is set. */
export type AnnouncementTimeMode = "fixed" | "after_prayer" | "none";

export type WeeklyLesson = {
  id: string;
  title: string;
  speaker: string | null;
  location: string | null;
  /** 0 = Sunday */
  day_of_week: number;
  after_prayer: Prayer | null;
  /** Lebanon wall-clock time, "18:30:00" */
  start_time: string | null;
  /** Short note shown in red in the timetable, e.g. "متوقف هذا الأسبوع". */
  note: string | null;
  published: boolean;
  created_at: string;
};

export type IbadahCategory = {
  id: string;
  slug: string;
  name: string;
  icon: string;
  sort_order: number;
  created_at: string;
};

export type IbadahRuling = {
  id: string;
  category_id: string;
  title: string;
  definition: string;
  question: string | null;
  answer: string;
  source_name: string;
  source_url: string;
  scholar: string | null;
  madhhab: string | null;
  verified: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type MediaSection = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string;
  sort_order: number;
  created_at: string;
};

export type MediaItem = {
  id: string;
  section_id: string;
  title: string;
  description: string | null;
  speaker: string | null;
  platform: "youtube" | "tiktok" | "instagram" | "facebook" | "x" | "other";
  /** Set for YouTube videos only; the others have video_url. */
  youtube_id: string | null;
  video_url: string | null;
  is_vertical: boolean;
  duration_seconds: number | null;
  recorded_at: string | null;
  published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};
