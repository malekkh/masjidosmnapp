// Copies all app data from the Supabase database into the self-hosted one, in one transaction.
// Accounts keep their UUIDs and bcrypt password hashes, so everyone can sign in as before.
//
// Usage:
//   SOURCE_DATABASE_URL="postgres://postgres.<ref>:<password>@<host>:5432/postgres" \
//   DATABASE_URL="postgres://masjid:<password>@localhost:5432/masjid" \
//   node scripts/import-from-supabase.mjs [--replace]
//
// Use Supabase's *session* connection string (port 5432), not the transaction pooler (6543).
// --replace empties the imported tables first (needed for the final re-import before switching over).
// Content that only exists on the new server (media sections, videos, the weekly schedule,
// announcement posters and the important mark) is kept, including who added it.
import postgres from "postgres";

const sourceUrl = process.env.SOURCE_DATABASE_URL;
const targetUrl = process.env.DATABASE_URL;
const replace = process.argv.includes("--replace");
if (!sourceUrl || !targetUrl) {
  console.error("Set SOURCE_DATABASE_URL (Supabase) and DATABASE_URL (new database).");
  process.exit(1);
}

// Target table -> columns, in foreign-key order. Column names match the Supabase tables.
const TABLES = {
  profiles: ["id", "full_name", "role", "avatar_url", "created_at"],
  questions: ["id", "user_id", "question", "category", "is_anonymous", "status", "answer", "answered_by", "answered_at", "created_at"],
  announcements: ["id", "title", "description", "speaker", "starts_at", "location", "published", "created_by", "created_at"],
  social_links: ["id", "platform", "url", "sort_order", "created_at"],
  ibadah_categories: ["id", "slug", "name", "icon", "sort_order", "created_at"],
  ibadah_rulings: ["id", "category_id", "title", "definition", "question", "answer", "source_name", "source_url", "scholar", "madhhab", "verified", "sort_order", "created_at", "updated_at"],
};
const ALL_TARGET_TABLES = ["sessions", "users", ...Object.keys(TABLES)];

const source = postgres(sourceUrl, { max: 1, ssl: sourceUrl.includes("localhost") ? false : "require" });
const target = postgres(targetUrl, { max: 1, onnotice: () => {} });

async function insertAll(tx, table, rows, columns) {
  for (let i = 0; i < rows.length; i += 500) {
    await tx`insert into ${tx(table)} ${tx(rows.slice(i, i + 500), ...columns)}`;
  }
}

try {
  // Read everything first, so the write transaction stays short.
  const users = await source`
    select id, lower(email) as email, nullif(encrypted_password, '') as password_hash, created_at
    from auth.users
    where email is not null and deleted_at is null
  `;
  const userIds = new Set(users.map((user) => user.id));

  const data = {};
  for (const [table, columns] of Object.entries(TABLES)) {
    data[table] = await source`select ${source(columns)} from public.${source(table)}`;
  }

  // Profiles of skipped auth users (no email) can't be kept; unlink their questions instead.
  const skippedProfiles = data.profiles.filter((profile) => !userIds.has(profile.id));
  data.profiles = data.profiles.filter((profile) => userIds.has(profile.id));
  for (const question of data.questions) {
    if (question.user_id && !userIds.has(question.user_id)) question.user_id = null;
    if (question.answered_by && !userIds.has(question.answered_by)) question.answered_by = null;
  }

  await target.begin(async (tx) => {
    if (replace) {
      // Not TRUNCATE ... CASCADE: that would also empty media_items, which references profiles.
      // Remember who added each video, delete children before parents, and restore the link below.
      await tx`create temp table media_owner on commit drop as select id, created_by from media_items where created_by is not null`;
      // Deleting announcements also deletes their posters; put them back below.
      await tx`create temp table kept_images on commit drop as select * from announcement_images`;
      await tx`create temp table kept_important on commit drop as select id from announcements where is_important`;
      for (const table of [...ALL_TARGET_TABLES].reverse()) await tx`delete from ${tx(table)}`;
    } else {
      for (const table of ALL_TARGET_TABLES) {
        const [{ exists }] = await tx`select exists (select 1 from ${tx(table)}) as exists`;
        if (exists) throw new Error(`table "${table}" already has rows; re-run with --replace to overwrite`);
      }
    }

    await insertAll(tx, "users", users, ["id", "email", "password_hash", "created_at"]);
    for (const [table, columns] of Object.entries(TABLES)) {
      await insertAll(tx, table, data[table], columns);
    }

    if (replace) {
      // Accounts keep their UUIDs, so the same admin owns their videos again.
      await tx`
        update media_items m set created_by = o.created_by
        from media_owner o
        where m.id = o.id and exists (select 1 from profiles p where p.id = o.created_by)
      `;
      await tx`
        insert into announcement_images
        select * from kept_images k where exists (select 1 from announcements a where a.id = k.announcement_id)
      `;
      await tx`update announcements set is_important = true where id in (select id from kept_important)`;
    }
  });

  console.log(`users: ${users.length}`);
  for (const table of Object.keys(TABLES)) console.log(`${table}: ${data[table].length}`);
  if (skippedProfiles.length) {
    console.warn(`skipped ${skippedProfiles.length} profile(s) whose auth user has no email or was deleted`);
  }
  const noPassword = users.filter((user) => !user.password_hash).length;
  if (noPassword) console.warn(`${noPassword} user(s) have no password and won't be able to sign in`);
  console.log("import complete");
} catch (error) {
  console.error("import failed, nothing was written:", error.message);
  process.exitCode = 1;
} finally {
  await Promise.all([source.end(), target.end()]);
}
