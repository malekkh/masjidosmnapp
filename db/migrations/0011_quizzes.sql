-- "اختبر معلوماتك": quizzes the admins write. Visitors answer them on the site; their answers are not stored.
create table quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 150),
  description text check (char_length(description) <= 500),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  -- Also changes when any of its questions does, so answers to an older version are not graded by mistake.
  updated_at timestamptz not null default now()
);

create table quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references quizzes (id) on delete cascade,
  position int not null,
  text text not null check (char_length(text) between 2 and 1000),
  options text[] not null check (cardinality(options) between 2 and 6),
  correct smallint[] not null, -- indexes into options, from 0; one or more
  explanation text check (char_length(explanation) <= 2000), -- shown with the result
  check (cardinality(correct) >= 1 and 0 <= all (correct) and cardinality(options) > all (correct)),
  -- Checked at commit, so a quiz can be renumbered in one statement.
  unique (quiz_id, position) deferrable initially deferred
);
