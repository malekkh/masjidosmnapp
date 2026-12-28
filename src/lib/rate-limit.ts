import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import { sql } from "@/lib/db";

// Fixed-window limiter kept in the database: on Vercel, requests are spread over several
// instances that come and go, so counting in memory would not limit anything.
const WINDOW_MINUTES = 15;
const MAX_PER_EMAIL = 10;
const MAX_PER_IP = 30;

async function hit(key: string, max: number) {
  const id = createHash("sha256").update(key).digest("hex");
  // One statement, so simultaneous attempts are all counted.
  const [{ count }] = await sql<{ count: number }[]>`
    insert into login_attempts as a (key, count, reset_at)
    values (${id}, 1, now() + make_interval(mins => ${WINDOW_MINUTES}))
    on conflict (key) do update set
      count = case when a.reset_at <= now() then 1 else a.count + 1 end,
      reset_at = case when a.reset_at <= now() then excluded.reset_at else a.reset_at end
    returning count
  `;
  return count <= max;
}

/**
 * Returns false once too many attempts were made for this email or from this IP.
 * The per-email limit is the real protection; the IP comes from x-forwarded-for, which Vercel sets itself.
 */
export async function allowAttempt(action: string, email: string): Promise<boolean> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  await sql`delete from login_attempts where reset_at <= now()`; // logins are rare, so it's cheap
  const emailOk = await hit(`${action}:email:${email.trim().toLowerCase()}`, MAX_PER_EMAIL);
  const ipOk = await hit(`${action}:ip:${ip}`, MAX_PER_IP);
  return emailOk && ipOk;
}
