# Production image: Next.js standalone server + database migrations.
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 TZ=UTC
RUN addgroup -S app && adduser -S app -G app

COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
# The migration runner needs the `postgres` package (no dependencies of its own). Next.js bundles
# it into the server code, so the standalone output doesn't contain a copy of it.
COPY --from=deps --chown=app:app /app/node_modules/postgres ./node_modules/postgres
COPY --from=build --chown=app:app /app/scripts/migrate.mjs /app/scripts/import-from-supabase.mjs /app/scripts/apply-content-fixes.mjs ./scripts/
COPY --from=build --chown=app:app /app/db/migrations ./db/migrations
COPY --from=build --chown=app:app /app/db/content-fixes.sql ./db/content-fixes.sql

USER app
EXPOSE 3000
# Apply any new migrations, then start the server.
CMD ["sh", "-c", "node scripts/migrate.mjs && exec node server.js"]
