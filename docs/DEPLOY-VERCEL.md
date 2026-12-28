# Deploying to Vercel (free) with a Neon database (free)

Vercel runs the app and Neon hosts PostgreSQL. This is the current plan;
[DEPLOY.md](DEPLOY.md) describes the alternative, one VPS running everything.

## 1. The Neon database

Created on 2026-12-28 through the Vercel integration, as `masjidosman-db` (Postgres 18, Frankfurt, free plan).
`vercel.json` runs the app in Frankfurt too, so queries stay fast. To create one again:

```bash
vercel integration add neon --name masjidosman-db --meta region=fra1 --meta auth=false \
  -e production -e preview --no-env-pull
```

This also sets `DATABASE_URL` (pooled, used by the app) in Vercel for production and preview.
Your `.env.local` holds the same database under other names, so local development keeps using the local one:

| Variable | Host | Used for |
|---|---|---|
| `NEON_POOLED_URL` | contains `-pooler` | what the app uses on Vercel |
| `NEON_DIRECT_URL` | no `-pooler` | migrations, copies, backups |

Both are passwords: never commit them or paste them into a chat.

## 2. Copy the local database to Neon (done 2026-12-28)

The local database is the one to copy: it has the videos, duas and schedule that Supabase never had.
In Git Bash, from the project folder (the Neon database must be empty):

```bash
PG="/c/Program Files/PostgreSQL/17/bin"
url() { node --env-file=.env.local -p "process.env.$1.trim()"; }

npm run db:migrate          # local first, so both have the same schema
mkdir -p backups
"$PG/pg_dump" "$(url DATABASE_URL)" -Fc --no-owner --no-acl --exclude-table-data=sessions -f backups/to-neon.dump
"$PG/pg_restore" --no-owner --no-acl --exit-on-error --single-transaction -d "$(url NEON_DIRECT_URL)" backups/to-neon.dump
```

Accounts keep their passwords; everyone just signs in again.

The sample videos (`npm run db:sample`) are copied too. They were removed from Neon with:

```sql
delete from media_items where description = 'مادة تجريبية للمعاينة فقط';
```

## 3. Go live

Push the branch, open its preview deployment, and check the pages, the dashboard login and adding
an announcement with a poster. Preview and production share this database, so edits made there are real.

Then merge the branch into `main`; Vercel deploys it to the live site. Keep Supabase and its
variables for a week as a fallback, then remove them.

## Changing the schema later

Vercel does not run migrations. Apply them **before** pushing code that needs them:

```bash
DATABASE_URL="$(node --env-file=.env.local -p 'process.env.NEON_DIRECT_URL.trim()')" npm run db:migrate
```

## Backups

Neon's free plan can only go back 6 hours, so take a dump every week or so, and before any migration.
`pg_dump` must be version 18 or newer, like the server (install PostgreSQL 18's command line tools;
the local PostgreSQL 17 can stay):

```bash
"/c/Program Files/PostgreSQL/18/bin/pg_dump" "$(node --env-file=.env.local -p 'process.env.NEON_DIRECT_URL.trim()')" \
  -Fc --no-owner --no-acl -f "backups/neon_$(date +%F).dump"
```

## Free plan limits

- Neon: 1 GB storage, 100 compute hours and 5 GB transfer a month. It sleeps after 5 minutes without
  visitors, so the first visit after that is a little slower.
- Vercel: requests are limited to 4.5 MB. The browser shrinks larger posters before uploading them.
