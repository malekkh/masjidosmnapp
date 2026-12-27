// Applies db/content-fixes.sql to DATABASE_URL without a full re-import (the import runs it too).
//   npm run db:fix-content
import { readFileSync } from "node:fs";
import postgres from "postgres";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
try {
  await sql.begin((tx) => tx.unsafe(readFileSync(new URL("../db/content-fixes.sql", import.meta.url), "utf8")));
  console.log("content fixes applied");
} catch (error) {
  console.error("content fixes failed, nothing was changed:", error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
