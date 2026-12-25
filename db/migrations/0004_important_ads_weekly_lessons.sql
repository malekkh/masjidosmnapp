-- The one announcement shown on the homepage under "إعلان مهم".
alter table announcements add column is_important boolean not null default false;
-- At most one at a time; marking another one replaces it (see announcements/actions.ts).
create unique index announcements_one_important_idx on announcements (is_important) where is_important;

-- The recurring weekly lesson schedule. A row repeats every week until it is hidden or deleted.
create table weekly_lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  speaker text,
  location text,
  day_of_week smallint not null check (day_of_week between 0 and 6), -- 0 = Sunday, as in JS and Postgres
  -- Either after a prayer (the clock time shifts through the year) or at a fixed time in Lebanon.
  after_prayer text check (after_prayer in ('fajr', 'dhuhr', 'asr', 'maghrib', 'isha')),
  start_time time,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  check (num_nonnulls(after_prayer, start_time) = 1)
);
