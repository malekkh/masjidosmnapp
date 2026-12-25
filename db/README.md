# Database

PostgreSQL 17. The schema lives in `migrations/`. `npm run db:migrate` applies each file once,
in filename order, and records it in the `schema_migrations` table. In production the app
container runs it on every start.

**Changing the schema:** add a new file such as `0002_add_lectures.sql`. Never edit a file
that has already been applied.

## Permissions (formerly Supabase RLS)

There is no row-level security: the app connects as one database user. The rules the RLS
policies used to enforce now live in the code.

| Rule | Where |
|---|---|
| Only answered questions are public | `fatawa/[id]/page.tsx`, `api/fatawa/answers/route.ts` (`status = 'answered'`) |
| Visitors see only their own questions | `account/page.tsx` (`user_id = profile.id`) |
| Admins and sheikhs moderate questions | `dashboard/(admin)/questions/actions.ts`, `questions/page.tsx` |
| Only admins manage announcements, the weekly schedule and sheikh accounts | `dashboard/(admin)/announcements/*`, `schedule/*`, `sheikhs/*` |
| Public announcements are published and hidden after their event day (Lebanon time); the important one is only on the homepage | `lib/announcements.ts` |
| Hidden weekly lessons are only visible to admins | `lib/weekly-lessons.ts` |
| Posters of unpublished announcements are only visible to admins | `api/announcement-images/[id]/route.ts` |
| Only verified rulings are public | `ibadah/**/page.tsx` (`verified = true`) |

**Any new query or action must apply the same kind of check**, using
`getProfileWithRole(...)` from `src/lib/auth.ts`.

## Accounts

- `users` holds the email and bcrypt password hash, `profiles` holds the name and role, and
  `sessions` holds the active logins (hashed tokens).
- **Making someone an admin:**
  `update profiles set role = 'admin' where id = (select id from users where email = 'name@example.com');`
- **Signing everyone out** (for example, after a suspected leak): `truncate sessions;`

## Local development

1. Create a database in your local PostgreSQL, for example `masjid`.
2. Put `DATABASE_URL=postgres://postgres:PASSWORD@localhost:5432/masjid` in `.env.local`.
3. `npm run db:migrate`
4. To copy in the real data, set `SOURCE_DATABASE_URL` (Supabase) and run `npm run db:import`.
   Add `-- --replace` to overwrite data that's already there.
