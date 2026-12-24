-- Self-hosted schema: the final state of the former supabase/schema.sql + migrations 0001-0008.
--
-- Differences from the Supabase version:
--   * `users` and `sessions` replace Supabase's auth.users. `users.id` keeps the same UUIDs,
--     and `password_hash` holds the same bcrypt hashes, so imported accounts keep working.
--   * No row-level security: the app connects as a single database user, and permission
--     checks (admin / sheikh / owner) live in the server actions and pages.
--   * No on_auth_user_created trigger: createUser() in src/lib/auth.ts inserts the profile.

create extension if not exists pgcrypto; -- gen_random_uuid() (built in since PG 13; harmless)

create type user_role as enum ('admin', 'sheikh', 'visitor');
create type question_status as enum ('pending', 'answered', 'rejected');

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  password_hash text, -- bcrypt; null = cannot sign in with a password
  created_at timestamptz not null default now()
);

create table sessions (
  id text primary key, -- SHA-256 of the cookie token; the token itself is never stored
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index sessions_user_id_idx on sessions (user_id);

create table profiles (
  id uuid primary key references users(id) on delete cascade,
  full_name text,
  role user_role not null default 'visitor',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  question text not null check (char_length(question) >= 10),
  category text not null default 'عام',
  is_anonymous boolean not null default false,
  status question_status not null default 'pending',
  answer text,
  answered_by uuid references profiles(id) on delete set null,
  answered_at timestamptz,
  created_at timestamptz not null default now()
);
create index questions_status_idx on questions (status, created_at desc);
create index questions_user_id_idx on questions (user_id);

create table announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  speaker text,
  starts_at timestamptz not null,
  location text,
  published boolean not null default false,
  created_by uuid not null references profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);
create index announcements_current_idx on announcements (published, starts_at desc);

create table social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table ibadah_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  icon text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table ibadah_rulings (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references ibadah_categories(id) on delete cascade,
  title text not null,
  question text,
  answer text not null,
  source_name text not null,
  source_url text not null,
  scholar text,
  madhhab text,
  verified boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  definition text
);
create index ibadah_rulings_category_idx on ibadah_rulings (category_id, sort_order);
