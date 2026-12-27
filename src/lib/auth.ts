import "server-only";
import { createHash, randomBytes } from "crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { PostgresError } from "postgres";
import { sql } from "@/lib/db";
import type { Profile, UserRole } from "@/lib/types";

// Database sessions: the browser holds a random token in an httpOnly cookie,
// the database stores only its SHA-256 hash. Passwords use bcrypt, the same
// algorithm Supabase Auth used, so imported users keep their passwords.

export const SESSION_COOKIE = "session"; // also read in proxy.ts
// The database row decides expiry (30 days, extended while the user is active);
// the cookie itself lives long so it never expires before its session does.
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const COOKIE_MAX_AGE_SECONDS = 400 * 24 * 60 * 60; // browsers cap cookies at 400 days

// Compared against when the email is unknown, so response time doesn't reveal which emails exist.
// (A fixed bcrypt hash of a random string at cost 12, like the stored ones; it never matches a real password.)
const DUMMY_HASH = "$2b$12$aV1tAyvOYHJIa8LcxO.QX.0TC/65JZLWJ02IgkYAgbNt1PXgIVuD2";

const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: COOKIE_MAX_AGE_SECONDS,
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

const BCRYPT_COST = 12;

export class EmailTakenError extends Error {}

/** bcrypt ignores bytes past 72; refuse rather than silently truncate (Arabic letters are 2 bytes). */
export function passwordTooLong(password: string) {
  return Buffer.byteLength(password, "utf8") > 72;
}

/** Creates a user and their profile in one transaction. Throws EmailTakenError for a used email. */
export async function createUser(input: { email: string; password: string; fullName: string; role: UserRole }): Promise<string> {
  if (passwordTooLong(input.password)) throw new Error("password longer than 72 bytes");
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);

  try {
    return await sql.begin(async (tx) => {
      const [user] = await tx<{ id: string }[]>`
        insert into users (email, password_hash) values (${normalizeEmail(input.email)}, ${passwordHash}) returning id
      `;
      await tx`insert into profiles (id, full_name, role) values (${user.id}, ${input.fullName}, ${input.role})`;
      return user.id;
    });
  } catch (error) {
    // 23505 = unique_violation on users.email
    if (error instanceof PostgresError && error.code === "23505") throw new EmailTakenError();
    throw error;
  }
}

/** Returns the user id if the email and password match, otherwise null. */
export async function verifyCredentials(email: string, password: string): Promise<string | null> {
  const [user] = await sql<{ id: string; password_hash: string | null }[]>`
    select id, password_hash from users where email = ${normalizeEmail(email)}
  `;
  const hash = user?.password_hash ?? DUMMY_HASH;
  const valid = await bcrypt.compare(password, hash);
  return user?.password_hash && valid ? user.id : null;
}

/** Creates a session and sets the cookie. Call only from Server Actions or Route Handlers. */
export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MS);
  const cookieStore = await cookies();
  // Replace any session this browser already had, and drop expired ones (logins are rare, so it's cheap).
  const previous = cookieStore.get(SESSION_COOKIE)?.value;
  if (previous) await sql`delete from sessions where id = ${hashToken(previous)}`;
  await sql`delete from sessions where expires_at < now()`;
  await sql`
    insert into sessions (id, user_id, expires_at) values (${hashToken(token)}, ${userId}, ${expiresAt})
  `;
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions);
}

/** Deletes the current session and its cookie. Call only from Server Actions or Route Handlers. */
export async function endSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) await sql`delete from sessions where id = ${hashToken(token)}`;
  cookieStore.delete(SESSION_COOKIE);
}

/** The signed-in user's id, or null. Cached for the duration of one request. */
export const getCurrentUserId = cache(async (): Promise<string | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const id = hashToken(token);
  const [session] = await sql<{ user_id: string; expires_at: string }[]>`
    select user_id, expires_at from sessions where id = ${id} and expires_at > now()
  `;
  if (!session) return null;

  // Sliding expiry: extend sessions that are past half their lifetime.
  if (new Date(session.expires_at).getTime() - Date.now() < SESSION_MS / 2) {
    await sql`update sessions set expires_at = ${new Date(Date.now() + SESSION_MS)} where id = ${id}`;
  }
  return session.user_id;
});

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  const [profile] = await sql<Profile[]>`select * from profiles where id = ${userId}`;
  return profile ?? null;
});

/** The current profile if it has one of the given roles, otherwise null. */
export async function getProfileWithRole(...roles: UserRole[]): Promise<Profile | null> {
  const profile = await getCurrentProfile();
  return profile && roles.includes(profile.role) ? profile : null;
}
