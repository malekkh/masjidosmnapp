// Fills a LOCAL database with sample videos and one announcement with a poster, to
// preview the pages with content.
// Usage: npm run db:sample            (add)
//        npm run db:sample -- --remove (remove the samples again)
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import sharp from "sharp";

const url = process.env.DATABASE_URL;
if (!url || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(url).hostname)) {
  console.error("Refusing to run: DATABASE_URL must point to a local database.");
  process.exit(1);
}

// Marks sample rows, so removal never touches real content.
const MARK = "مادة تجريبية للمعاينة فقط";
const POSTER = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" font-family="Arial" text-anchor="middle" fill="#fff">
  <rect width="900" height="1200" fill="#0a3b33"/><rect x="40" y="40" width="820" height="1120" fill="none" stroke="#d9a441" stroke-width="6"/>
  <text x="450" y="300" font-size="110" font-weight="bold" fill="#d9a441">دورة علمية</text>
  <text x="450" y="440" font-size="64">شرح الأربعين النووية</text>
  <text x="450" y="700" font-size="48">بعد صلاة المغرب</text>
  <text x="450" y="790" font-size="48">مسجد عثمان بن عفان - برقايل</text>
  <text x="450" y="1080" font-size="36" fill="#d9a441">ملصق تجريبي</text></svg>`;
const sql = postgres(url, { max: 1, onnotice: () => {} });

try {
  await sql.begin(async (tx) => {
    const removed = await tx`delete from media_items where description = ${MARK}`;
    const removedAnnouncements = await tx`delete from announcements where description like ${`%${MARK}`}`;
    if (process.argv.includes("--remove")) {
      console.log(`removed ${removed.count} items and ${removedAnnouncements.count} announcements`);
      return;
    }

    const samples = JSON.parse(await readFile(new URL("./sample-media.json", import.meta.url), "utf8"));
    let count = 0;
    for (const [slug, items] of Object.entries(samples)) {
      for (const item of items) {
        const result = await tx`
          insert into media_items (section_id, title, description, speaker, youtube_id, duration_seconds)
          select id, ${item.title}, ${MARK}, ${item.speaker}, ${item.youtube_id}, ${item.duration_seconds}
          from media_sections where slug = ${slug}
        `;
        count += result.count;
      }
    }
    // The announcement needs an owner; skip it when no admin account exists yet.
    const [admin] = await tx`select id from profiles where role = 'admin' limit 1`;
    if (admin) {
      const description = `بشرى لطلاب العلم الشرعي\n\nيعلن المسجد عن إقامة دورة علمية في شرح الأربعين النووية، والدعوة عامة، ويوجد مكان مخصص للنساء.\n\n${MARK}`;
      const { data, info } = await sharp(Buffer.from(POSTER)).webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
      const [{ id }] = await tx`
        insert into announcements (title, description, speaker, location, starts_at, published, created_by)
        values ('دورة علمية: شرح الأربعين النووية', ${description}, 'شيخ المسجد', 'مسجد عثمان بن عفان', now() + interval '14 days', true, ${admin.id})
        returning id
      `;
      await tx`insert into announcement_images (announcement_id, data, width, height) values (${id}, ${data}, ${info.width}, ${info.height})`;
    }
    console.log(`added ${count} sample items${admin ? " and 1 announcement" : ""}`);
  });
} catch (error) {
  console.error("failed:", error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
