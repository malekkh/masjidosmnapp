# Masjid Osman bin Affan app

Next.js 16 + PostgreSQL, self-hosted on a single VPS.

## Running it locally

```bash
npm install
cp .env.example .env.local     # then set DATABASE_URL to your local PostgreSQL
npm run db:migrate
npm run dev                    # http://localhost:3000
```

To work with the real data, see "Local development" in [db/README.md](db/README.md).

## Layout

- `src/lib/db.ts`: the database connection (postgres.js). In Server Components use `await db()`; in Server Actions and Route Handlers use `sql`.
- `src/lib/auth.ts`: email/password accounts and database sessions; `getCurrentProfile()` and `getProfileWithRole()`.
- `src/proxy.ts`: sends signed-out visitors from `/dashboard` to the login page.
- `db/migrations/`: the schema. See [db/README.md](db/README.md), including where the permission checks live.

## Deploying

See [docs/DEPLOY.md](docs/DEPLOY.md): OVH VPS setup, importing from Supabase, backups, and the monthly checklist.
