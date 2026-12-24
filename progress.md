# Project progress: Masjid Osman bin Affan app

Last updated: 2026-12-24

## 1. Move from Vercel + Supabase to a self-hosted VPS: DONE (code), not yet deployed

**Branch:** `migrate-off-supabase`. Commit `8516627` is pushed to GitHub. **Do not merge into `main` until the VPS is live**: Vercel deploys `main` and has no database for the new code.

**Decisions**
- Hosting: an **OVH VPS-1** (2 vCores, 4 GB RAM, about €4–6/month), Ubuntu 24.04, Cloudflare DNS (free).
- Stack on the server: Docker Compose with 3 containers, `db` (Postgres 17), `app` (Next.js standalone) and `caddy` (HTTPS).
- No Better Auth or Drizzle: our own small auth module plus the `postgres` (postgres.js v4) package.

**What was built**
- `src/lib/db.ts`: database connection. Server Components use `await db()`; Server Actions and Route Handlers use `sql`.
- `src/lib/auth.ts`: email/password login with bcrypt (Supabase hashes imported as-is) and database sessions (`session` cookie). Rate limiting is in `src/lib/rate-limit.ts`.
- The rules Supabase RLS enforced now live in the code. The list is in `db/README.md`.
- `db/migrations/` holds the schema. `npm run db:migrate` applies new files; the server runs it automatically on start.
- `scripts/import-from-supabase.mjs` copies all data (`npm run db:import`, add `-- --replace` to overwrite). `--replace` keeps media/videos.
- `Dockerfile`, `docker-compose.yml`, `Caddyfile`, `scripts/backup.sh`, and **`docs/DEPLOY.md`**, the full OVH setup guide with the monthly checklist.

**Bugs found and fixed:** answer/reject question had no role check (only RLS protected it). `proxy.ts` was at the project root, so it never ran; it's now `src/proxy.ts`.

**Local setup (done):** local Postgres 17, database `masjid`, `DATABASE_URL` in `.env.local` (also in `.env`). Supabase data imported through the **session pooler** URL; the direct `db.<ref>.supabase.co` host fails because it's IPv6-only.

**Still to do for go-live:** buy the VPS and domain, follow `docs/DEPLOY.md`, import data, test, then switch DNS. Keep Vercel and Supabase for one week, then cancel.

## 2. Homepage redesign + video sections: BUILT, tested, NOT committed yet

Request: remove prayer times, center the hero title, redesign in the style of othmanalkhamees.com (keeping our colors), and add المحاضرات / المجالس العلمية / الخطب المنبرية with YouTube videos playing inside the site.

**Design (from the reference site's Tailwind classes)**
- Font changed from Cairo to **Alexandria**. The emerald/amber palette is kept; new tints `--tint` and `--tint-soft` were added in `globals.css`.
- Sticky white header with pill-style nav links (active page highlighted), an "اسأل عن دينك" button, and a mobile menu below `lg`.
- Hero: centered title over an emerald gradient with an eight-pointed star pattern (`.hero-pattern`), plus a glass bar with links to the 3 sections.
- Sections: pill label + title + subtitle (`SectionHeading`), video cards (16:9 thumbnail, play icon, duration), stats "بالأرقام", a call-to-action box, and a dark footer with an amber stripe.
- Phones: video rows swipe sideways. Tablet and desktop: a grid.

**Database:** `db/migrations/0002_media.sql`
- `media_sections` (slug, name, icon): seeded with `lectures`, `majalis`, `khutab`. A new section is just one inserted row.
- `media_items`: stores the **YouTube video id** plus title, speaker, description, duration, date and published flag. The URL, embed and thumbnail are derived from the id. Videos are never stored.

**Pages**
- `/media`: all sections.
- `/media/[section]`: one section, paginated at 12 per page.
- `/media/[section]/[id]`: watch page. The player loads YouTube's iframe (youtube-nocookie) only on click.
- `/dashboard/media` (admin only): add, edit and delete videos. Paste any YouTube link; a thumbnail preview shows when it's recognized.

**Key files:** `src/lib/media.ts`, `src/lib/youtube.ts`, `src/components/media/*`, `src/components/SectionHeading.tsx`, `src/components/useActionForm.ts` (forms keep their input on validation errors), `src/app/page.tsx`.

**Tested:** 31 end-to-end checks for media, the earlier 21 auth checks still pass, 26 YouTube-parser checks, screenshots at desktop and 390px phone width (no horizontal overflow), and the play button loads the YouTube embed.

**After pulling these changes:** run `npm run db:migrate` (creates the media tables). This was already done on the local DB.

## Next steps
- [ ] Review the redesign in the browser (`npm run dev`), then commit it to the branch.
- [ ] Add real videos through `/dashboard/media`.
- [ ] Deploy to OVH (`docs/DEPLOY.md`).
- [ ] Optional: let sheikhs (not only admins) add videos, and a real hero photo instead of the pattern.
