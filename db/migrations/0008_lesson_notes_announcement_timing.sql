-- A short note on a weekly lesson, shown in red in the timetable (e.g. "متوقف هذا الأسبوع").
alter table weekly_lessons add column note text check (char_length(note) <= 200);

-- How an announcement's time is shown: a clock time (as before), after a prayer, or the date only.
-- starts_at still holds the day; for "after_prayer" and "none" its time part only orders the list.
alter table announcements
  add column time_mode text not null default 'fixed' check (time_mode in ('fixed', 'after_prayer', 'none')),
  add column after_prayer text check (after_prayer in ('fajr', 'dhuhr', 'asr', 'maghrib', 'isha')),
  add constraint announcements_prayer_matches_mode check ((time_mode = 'after_prayer') = (after_prayer is not null));
