-- Video content (lectures, scholarly gatherings, Friday sermons) hosted on YouTube.
-- Only metadata and the YouTube video id are stored; videos play through YouTube's embedded player.
--
-- Reusable by design: every section is a row in media_sections, so a new section
-- (e.g. Quran recitations) is one insert, with no schema or code change.

create table media_sections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'), -- used in URLs: /media/<slug>
  name text not null,
  description text,
  icon text not null default 'PlayCircle', -- lucide-react icon name
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table media_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references media_sections(id) on delete restrict,
  title text not null check (char_length(title) between 3 and 200),
  description text,
  speaker text,
  -- The 11-character YouTube id. The watch URL, embed URL and thumbnail are all derived from it,
  -- so whatever link format the admin pastes (watch, youtu.be, shorts, live) is stored the same way.
  youtube_id text not null check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  duration_seconds int check (duration_seconds is null or duration_seconds > 0),
  recorded_at timestamptz, -- when it was delivered; null = unknown
  published boolean not null default true,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index media_items_section_idx on media_items (section_id, published, recorded_at desc nulls last, created_at desc);

insert into media_sections (slug, name, description, icon, sort_order) values
  ('lectures', 'المحاضرات', 'محاضرات ودروس في العقيدة والفقه والسيرة والرقائق', 'Presentation', 1),
  ('majalis', 'المجالس العلمية', 'مجالس علمية في شرح المتون وكتب أهل العلم', 'BookOpenText', 2),
  ('khutab', 'الخطب المنبرية', 'خطب الجمعة والعيدين من على منبر المسجد', 'Mic', 3);
