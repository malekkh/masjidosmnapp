import "server-only";
import { connection } from "next/server";
import postgres from "postgres";

// Timestamps come back as ISO strings (like Supabase returned them), so the
// existing `string` types and client components keep working unchanged.
const TIMESTAMP_OIDS = [1184]; // timestamptz (the only timestamp type in the schema)

function createSql() {
  // postgres() connects lazily, so a missing DATABASE_URL only fails at the first query.
  return postgres(process.env.DATABASE_URL ?? "", {
    // Small and short-lived: on Vercel every instance has its own pool, and Neon's pooler sits behind them.
    max: 5,
    idle_timeout: 10,
    types: {
      // Read-only override; Dates sent as parameters are typed by the server (postgres.js v4).
      isoTimestamp: {
        from: TIMESTAMP_OIDS,
        parse: (value: string) => new Date(value).toISOString(),
      },
    },
  });
}

// Reuse one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof createSql> };

/** Use directly in Server Actions and Route Handlers. */
export const sql = globalForDb.sql ?? createSql();
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;

/**
 * Use in Server Components. Marks the render as dynamic so pages are rendered per
 * request (as they were with Supabase) instead of querying the database at build time.
 */
export async function db() {
  await connection();
  return sql;
}
