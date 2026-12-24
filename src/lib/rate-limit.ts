import "server-only";
import { headers } from "next/headers";

// In-memory fixed-window limiter. Enough for a single VPS running one Node process;
// it resets on restart, which is acceptable for slowing down password guessing.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_EMAIL = 10;
const MAX_PER_IP = 30;
const attempts = new Map<string, { count: number; resetAt: number }>();

function hit(key: string, max: number, now: number) {
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}

/**
 * Returns false once too many attempts were made for this email or from this IP.
 * The per-email limit is the real protection: forwarded IP headers can be spoofed.
 */
export async function allowAttempt(action: string, email: string): Promise<boolean> {
  const now = Date.now();
  if (attempts.size > 10_000) {
    for (const [key, entry] of attempts) if (entry.resetAt <= now) attempts.delete(key);
  }

  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const emailOk = hit(`${action}:email:${email.trim().toLowerCase()}`, MAX_PER_EMAIL, now);
  const ipOk = hit(`${action}:ip:${ip}`, MAX_PER_IP, now);
  return emailOk && ipOk;
}
