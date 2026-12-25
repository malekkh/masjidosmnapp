-- Posters for announcements, uploaded from the dashboard.
--
-- Stored in the database (resized to WebP, a few hundred KB each) so the nightly pg_dump covers
-- them and redeploying the app container can't lose them. Kept out of the announcements table so
-- listing announcements never loads image data.
create table announcement_images (
  -- Every upload gets a new id, and the id is in the image URL, so images can be cached forever.
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid not null unique references announcements(id) on delete cascade,
  data bytea not null, -- always WebP
  width int not null check (width > 0),
  height int not null check (height > 0),
  created_at timestamptz not null default now()
);
