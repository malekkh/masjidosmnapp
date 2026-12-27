# Project progress: Masjid Osman bin Affan app

Last updated: 2026-12-27

**Branch:** `migrate-off-supabase`. Everything below is committed and pushed (latest: `40db453`, plus the admins page once it's committed).
**Do not merge into `main` until the OVH server is live:** Vercel deploys `main` and has no database for the new code.

## 1. Move from Vercel + Supabase to a self-hosted VPS: DONE (code), not yet deployed

**Decisions**
- Hosting: an **OVH VPS-1** (2 vCores, 4 GB RAM, about €4–6/month), Ubuntu 24.04, Cloudflare DNS (free).
- On the server: Docker Compose with 3 containers: `db` (Postgres 17), `app` (Next.js standalone) and `caddy` (HTTPS).
- No Better Auth or Drizzle: our own small auth module plus the `postgres` (postgres.js v4) package.

**What was built**
- `src/lib/db.ts`: database connection. Server Components use `await db()`; Server Actions and Route Handlers use `sql`.
- `src/lib/auth.ts`: email/password login with bcrypt (Supabase hashes imported as-is) and database sessions (`session` cookie). Rate limiting is in `src/lib/rate-limit.ts`.
- The rules Supabase RLS used to enforce are now in the code (every dashboard action checks the admin role). The list is in `db/README.md`.
- `db/migrations/` holds the schema. `npm run db:migrate` applies new files; the server runs it automatically on start. **Never edit an applied migration: add a new numbered file.**
- `scripts/import-from-supabase.mjs` copies all data (`npm run db:import`, add `-- --replace` to overwrite; it keeps media and adhkar).
- `Dockerfile`, `docker-compose.yml`, `Caddyfile`, `scripts/backup.sh`, and **`docs/DEPLOY.md`** (the full OVH setup guide with the monthly checklist).

**Local setup (done):** local Postgres 17, database `masjid`, `DATABASE_URL` in `.env.local` (also in `.env`). Supabase data was imported through the **session pooler** URL; the direct `db.<ref>.supabase.co` host fails because it's IPv6-only.

**Still to do for go-live:** buy the VPS and domain, follow `docs/DEPLOY.md`, import data, test, then switch DNS. Keep Vercel and Supabase for one week, then cancel.

## 2. Site features (all committed)

**Homepage** (`src/app/page.tsx`)
- Hero with the mosque photo and site search; prayer times removed.
- The one "important" announcement, then **خدمات المسجد**: 8 cards (أذكار، أدعية من القرآن والسنة، الرقية الشرعية، أحكام العبادات، إعلانات المسجد، سبحة، قبلة، نبذة). 2 a row on phones and tablets, 4 on large screens.
- **مسارات الدعوة والعلم**: the media section cards (label only, no big title), then the stats "بالأرقام".

**Media (videos)**: migration `0002_media.sql`. Sections (`media_sections`) and items (`media_items`) store the **YouTube id** plus metadata, never video files. Pages are `/media`, `/media/[section]` and `/media/[section]/[id]` (click-to-load youtube-nocookie player). Admins manage sections and videos at `/dashboard/media`.

**Adhkar / duas / ruqyah in the database**: migrations `0006_dhikr.sql` (schema + 180 items) and `0007_merge_duas.sql`.
- Tables: `dhikr_collections` (one page, e.g. `/dhikr/duas`), then `dhikr_sections` (ordered), then `dhikr_items` (kind `quran`/`sunnah`/`text`, text, title, reference, note, repeat count, position).
- `/dhikr/duas`, "أدعية من القرآن والسنة": أدعية من القرآن (48, from dorar.net) and أدعية من السنة (96, from kalemtayeb.com).
- `/dhikr/ruqyah`, "الرقية الشرعية" (from saaid.org): conditions (3), Quran passages (20, verse references added by us, please verify), duas (13).
- Quran text uses the **Amiri Quran** font (`src/lib/fonts.ts`, `.font-quran`). Items have copy buttons and appear in site search.
- Sources are stored in the DB but deliberately not shown on the pages.
- Admins edit everything at `/dashboard/dhikr`: page title/description; add, rename, reorder and delete sections; add, edit, move and delete items. Numbering stays 1..n automatically.

**Other pages**
- `/tasbih`: tap counter per dhikr (33/100/no limit), saved in the visitor's browser only.
- `/qibla`: bearing from the mosque (approximate coordinates 34.53, 36.09 in `QiblaFinder.tsx`; replace with the exact location) or from the visitor's location, with a live compass on phones.
- `/about`, `/announcements` (posters, weekly lesson schedule), `/ibadah`, `/adhkar` (Hisn al-Muslim API), `/search`.

**Dashboard** (`/dashboard`, admin only): overview, المرئيات, الأدعية والرقية, إعلانات المسجد, الجدول الأسبوعي, المسؤولون (add admins; see below).

## 3. Testing notes
- End-to-end scripts run against a separate test cluster (scratchpad `pgdata`, port 55432, database `masjid_test`) with `next start -p 3456`, never against the real local data.
- Results so far: 21 auth checks, 31 media checks, 19 dhikr dashboard checks, all passing. Screenshots are checked at desktop width and at 390px phone width.

## 4. Dev tips
- Test on a phone through a Cloudflare quick tunnel: `cloudflared tunnel --url http://localhost:3000` while `npm run dev` runs. `next.config.ts` allows `*.trycloudflare.com` for dev only. The URL changes every time.
- After pulling, run `npm run db:migrate`.

## Next steps
- [ ] Verify the ruqyah verse references and the mosque coordinates for the qibla page.
- [ ] Add real videos through `/dashboard/media`.
- [ ] Deploy to OVH (`docs/DEPLOY.md`), then merge into `main`.
