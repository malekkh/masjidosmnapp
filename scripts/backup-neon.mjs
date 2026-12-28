// Saves a backup of the live (Neon) database to backups/.   npm run db:backup
// Needs pg_dump at least as new as the server (Neon runs PostgreSQL 18). It is looked for in
// C:\Program Files\PostgreSQL and on the PATH; set PG_BIN to a "bin" folder to use another one.
// Signed-in sessions and login attempts are left out: they are temporary, so everyone signs in again after a restore.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const raw = process.env.NEON_DIRECT_URL?.trim();
if (!raw) fail("NEON_DIRECT_URL is not set in .env.local (see docs/DEPLOY-VERCEL.md).");
const url = new URL(raw);
if (url.hostname.includes("-pooler")) fail("NEON_DIRECT_URL must be the direct connection, without -pooler.");

// The password goes through the environment, so it never shows in the process list.
const env = { ...process.env, PGPASSWORD: decodeURIComponent(url.password) };
url.password = "";

/** Every folder that may hold the PostgreSQL tools; "" means the PATH. */
function toolFolders() {
  if (process.env.PG_BIN) return [process.env.PG_BIN];
  const root = "C:\\Program Files\\PostgreSQL";
  const installed = process.platform === "win32" && existsSync(root) ? readdirSync(root).map((version) => path.join(root, version, "bin")) : [];
  return [...installed, ""];
}

function findTools() {
  return toolFolders()
    .map((folder) => {
      const { stdout } = spawnSync(path.join(folder, "pg_dump"), ["--version"], { encoding: "utf8" });
      return { folder, major: Number(stdout?.match(/\) (\d+)/)?.[1] ?? 0) };
    })
    .sort((a, b) => b.major - a.major)[0];
}

const sql = postgres(raw, { max: 1, onnotice: () => {} });
let serverMajor;
try {
  const [row] = await sql`select current_setting('server_version_num')::int / 10000 as major`;
  serverMajor = row.major;
} catch (error) {
  fail(`Could not connect to the database: ${error.message}`);
} finally {
  await sql.end();
}

const tools = findTools();
if (tools.major < serverMajor) {
  fail(
    `The database runs PostgreSQL ${serverMajor}, but ${tools.major ? `the newest pg_dump here is version ${tools.major}` : "pg_dump was not found"}.\n` +
      `Install the PostgreSQL ${serverMajor} command line tools (docs/DEPLOY-VERCEL.md, "Backups"), then try again.`,
  );
}

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "backups");
mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().slice(0, 19).replace("T", "_").replaceAll(":", "");
const file = path.join(dir, `neon_${stamp}.dump`);
const partial = `${file}.partial`;

const dump = spawnSync(
  path.join(tools.folder, "pg_dump"),
  ["-Fc", "--no-owner", "--no-acl", "--exclude-table-data=public.sessions", "--exclude-table-data=public.login_attempts", "-f", partial, "-d", url.href],
  { env, stdio: "inherit" },
);
// Reading the table of contents back proves the file is a usable archive.
const check = dump.status === 0 && spawnSync(path.join(tools.folder, "pg_restore"), ["--list", partial], { encoding: "utf8" });
const tables = check && check.status === 0 ? (check.stdout.match(/ TABLE DATA /g) ?? []).length : 0;
if (!tables) {
  rmSync(partial, { force: true });
  fail("Backup failed; no file was saved.");
}
renameSync(partial, file);
console.log(`Saved ${path.relative(process.cwd(), file)} (${(statSync(file).size / 1024 / 1024).toFixed(1)} MB, ${tables} tables).`);
console.log("Keep a copy somewhere other than this computer. It contains account emails and password hashes, so don't share it.");
