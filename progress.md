# Project progress: Masjid Osman bin Affan app

Last updated: 2026-12-27

**Branch:** `migrate-off-supabase`. Everything below is committed and pushed (latest: `e4ed1d7`).
**Plan changed (2026-12-28):** the site stays on Vercel (free) with the database on Neon (free) instead of a VPS. Steps: `docs/DEPLOY-VERCEL.md`. The VPS notes below are kept as an alternative.
**Live since 2026-12-28** at https://masjidosmnapp.vercel.app: Vercel deploys every push to `main`. Apply new migrations to Neon before pushing.

## 1. Move from Vercel + Supabase to a self-hosted VPS: DONE (code), not yet deployed

**Decisions**
- Hosting: an OVH VPS with Ubuntu 24.04 and Cloudflare DNS (free).
- **Server size:** OVH VPS-1 (2 vCores, 4 GB) is out of stock. The plan is now **VPS-2** (4 vCores, 8 GB RAM, 75 GB NVMe, about $8.50–11.60/month). It will also host a **second app** (Next.js + NestJS + Postgres).
- Alternatives compared, if OVH doesn't work out:
  - **Netcup VPS 1000 G12** (4 vCores, 8 GB, 256 GB, about €10–14.50/month, 12-month contract)
  - **Hetzner CX33** (about €8.49/month, monthly only; its smaller CX23 is also out of stock)
  - Contabo was ruled out because it is less stable.
- On the server: Docker Compose with 3 containers: `db` (Postgres 17), `app` (Next.js standalone) and `caddy` (HTTPS).
- No Better Auth or Drizzle: our own small auth module plus the `postgres` (postgres.js v4) package.

**What was built**
- `src/lib/db.ts`: database connection. Server Components use `await db()`; Server Actions and Route Handlers use `sql`.
- `src/lib/auth.ts`: email/password login with bcrypt (Supabase hashes imported as-is) and database sessions (`session` cookie). Rate limiting is in `src/lib/rate-limit.ts`.
- The rules Supabase RLS used to enforce are now in the code (every dashboard action checks the admin role). The list is in `db/README.md`.
- `db/migrations/` holds the schema (0001–0008). `npm run db:migrate` applies new files; the server runs it automatically on start. **Never edit an applied migration: add a new numbered file.**
- `scripts/import-from-supabase.mjs` copies all data (`npm run db:import`, add `-- --replace` to overwrite). It keeps the content that exists only on the new server (media, schedule, posters, the important mark).
- **`db/content-fixes.sql`**: corrections to *imported* content (ibadah rulings). A migration can't hold these, because migrations run before the import and the import would overwrite them. The import applies this file at the end of every run, and `npm run db:fix-content` applies it on its own. Every statement must be safe to run again.
- `Dockerfile`, `docker-compose.yml`, `Caddyfile`, `scripts/backup.sh`, and **`docs/DEPLOY.md`** (the full OVH setup guide with the monthly checklist).

**Local setup (done):** local Postgres 17, database `masjid`, `DATABASE_URL` in `.env.local` (also in `.env`). Supabase data was imported through the **session pooler** URL; the direct `db.<ref>.supabase.co` host fails because it's IPv6-only.

**Still to do for go-live:**
1. Buy the VPS and domain.
2. Update `docs/DEPLOY.md` for VPS-2 and the shared two-app setup: one Caddy for both domains, one Postgres with a separate database and user per app.
3. Follow `docs/DEPLOY.md`, import the data, test, then switch DNS.
4. Keep Vercel and Supabase for one week, then cancel them.

## 2. Site features (all committed)

**Homepage** (`src/app/page.tsx`)
- Hero with the mosque photo and site search; prayer times removed.
- The one "important" announcement, when there is one (link "كل الإعلانات"). There is no separate timetable button any more.
- **خدمات المسجد**: 8 cards:
  - أذكار
  - أدعية من القرآن والسنة
  - الرقية الشرعية
  - أحكام العبادات
  - **الدروس الأسبوعية** (opens the timetable at `/announcements`)
  - سبحة
  - قبلة
  - نبذة
- Card layout:
  - 2 a row on phones and tablets, 4 on large screens.
  - On phones and tablets "الدروس الأسبوعية" comes first, across the full row. It has the green pattern background, a gold border, a gold icon tile and a white title.
  - The "نبذة" title is gold.
- **مسارات الدعوة والعلم**: the media section cards (label only, no big title), then the stats "بالأرقام".

**Media (videos)**: migration `0002_media.sql`.
- Sections (`media_sections`) and items (`media_items`) store a link plus metadata, never video files.
- Videos and reels can come from **YouTube, TikTok, Instagram, Facebook or X** (played in the site), or any other site (a button opens it there). Migration `0010_media_platforms.sql`; link handling is in `src/lib/video.ts`, and `src/lib/resolve-video-link.ts` follows the apps' share links when saving.
- Pages are `/media`, `/media/[section]` and `/media/[section]/[id]` (click-to-load player). The watch page no longer overflows on phones.
- Admins manage sections and videos at `/dashboard/media`.

**Announcements and weekly lessons** (migration `0008_lesson_notes_announcement_timing.sql`)
- Each announcement has a date and a time setting:
  - **ساعة محددة** (a clock time)
  - **بعد صلاة الفجر/الظهر/العصر/المغرب/العشاء**. On a Friday, "after Dhuhr" reads "بعد صلاة الجمعة".
  - **بدون وقت** (date only)
- The setting is stored in `time_mode` and `after_prayer`, and shown by `formatAnnouncementWhen` in `src/lib/schedule.ts`.
- Weekly lessons have an optional **note** (up to 200 characters), shown **in red** in the timetable, e.g. "متوقف هذا الأسبوع".

**Adhkar / duas / ruqyah in the database**: migrations `0006_dhikr.sql` (schema + 180 items) and `0007_merge_duas.sql`.
- Tables: `dhikr_collections` (one page, e.g. `/dhikr/duas`), then `dhikr_sections` (ordered), then `dhikr_items` (kind `quran`/`sunnah`/`text`, text, title, reference, note, repeat count, position).
- `/dhikr/duas`, "أدعية من القرآن والسنة": أدعية من القرآن (48, from dorar.net) and أدعية من السنة (96, from kalemtayeb.com).
- `/dhikr/ruqyah`, "الرقية الشرعية" (from saaid.org): conditions (3), Quran passages (20, verse references added by us, please verify), duas (13).
- Quran text uses the **Amiri Quran** font (`src/lib/fonts.ts`, `.font-quran`). Items have copy buttons and appear in site search.
- Sources are stored in the DB but deliberately not shown on the pages.
- Admins edit everything at `/dashboard/dhikr`: page title/description; add, rename, reorder and delete sections; add, edit, move and delete items. Numbering stays 1..n automatically.

**Ibadah rulings** (`/ibadah`, imported from Supabase)
- Each line of a ruling's answer is one point on the page.
- 19 rulings were regrouped through `db/content-fixes.sql`, including "متى يجب الغُسل وكيفيّته؟" (now 2 points). Short items of the same list share one point; long ones keep one point each, with the intro as its own point. Typos in those lines were fixed.
- **Please check:** "إزاعة النفوس" was changed to "إزهاق النفوس" (حالات يحرم فيها الصيد).
- **Missing content:** "تنبيهين مهمين في أحكام الصيد" has only its title as its answer. It needs the real text, or should be hidden.

**Asma Allah al-husna** (`/asma`, 99 names), **Fadail al-aamal** (`/fadail`, 99 chapters), **Tanbihat** (`/tanbihat`, 135 chapters) and **Asila muhimma** (`/asila`, 83 questions): not in the database. The texts are `content/*.md`, read by `src/lib/books.ts`; edit the file and deploy to change one. The build fails with the line number if the format is broken.

**اختبر معلوماتك** (`/quiz`, `/quiz/[id]`): migration `0011_quizzes.sql`.
- Admins manage quizzes at `/dashboard/quizzes`: each has a title, a description, a published switch, and questions with 2 to 6 options, one or more right answers and an optional explanation. New quizzes start hidden; admins can preview them.
- The right answers never reach the browser before the visitor submits (`src/app/quiz/actions.ts`). Visitors' answers and scores are not stored.

**Other pages**
- `/tasbih`: tap counter per dhikr (33/100/no limit), saved in the visitor's browser only.
- `/qibla`: bearing from the mosque (approximate coordinates 34.53, 36.09 in `QiblaFinder.tsx`; replace with the exact location) or from the visitor's location, with a live compass on phones.
- `/social` (تواصل معنا): each platform's icon on its own brand color, name only (no descriptions). The footer icons are unchanged.
- `/about`, `/announcements` (weekly timetable and upcoming announcements with posters), `/adhkar` (Hisn al-Muslim API), `/search`.

**Dashboard** (`/dashboard`, admin only): overview, المرئيات, الأدعية والرقية, اختبر معلوماتك, إعلانات المسجد, الجدول الأسبوعي, المسؤولون (add admins or promote an existing account; remove admin rights; at least one admin always remains).

## 3. Testing notes
- End-to-end scripts run against a separate test cluster (scratchpad `pgdata`, port 55432, database `masjid_test`) with `next start -p 3456`, never against the real local data.
- Results so far, all passing:
  - 21 auth checks
  - 31 media checks
  - 19 dhikr dashboard checks
  - 14 admins checks
  - 16 announcement timing, lesson note, homepage and social checks
- Screenshots are checked at desktop width and at 390px phone width (no sideways scrolling).

## 4. Dev tips
- Test on a phone through a Cloudflare quick tunnel: `cloudflared tunnel --url http://localhost:3000` while `npm run dev` runs. `next.config.ts` allows `*.trycloudflare.com` for dev only. The URL changes every time, and quick tunnels expire after a while, so restart it when the link stops working.
- After pulling, run `npm run db:migrate`, then `npm run db:fix-content`.
- On Windows, insert Arabic test data with Node, not `psql` (psql mangles it into "????").

## Next steps
- [ ] Verify the ruqyah verse references, the mosque coordinates for the qibla page, and the "إزهاق النفوس" change.
- [ ] Provide the text of "تنبيهين مهمين في أحكام الصيد", or hide it.
- [ ] Add real videos through `/dashboard/media`.
- [x] Live on Vercel + Neon (2026-12-28).
- [ ] Around 2027-01-04: remove Supabase and its variables in Vercel.
- [ ] Install the PostgreSQL 18 command line tools, then take the first Neon backup with `npm run db:backup`.
