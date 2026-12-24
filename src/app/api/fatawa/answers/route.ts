import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import type { Question } from "@/lib/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const category = searchParams.get("category")?.trim() ?? "";

  // Escape LIKE wildcards so a search for "%" or "_" matches those characters literally.
  const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

  let data: Question[];
  try {
    data = await sql<Question[]>`
      select * from questions
      where status = 'answered'
        ${category ? sql`and category = ${category}` : sql``}
        ${q ? sql`and question ilike ${pattern}` : sql``}
      order by answered_at desc
      limit 30
    `;
  } catch {
    return NextResponse.json({ error: "تعذّر جلب الإجابات" }, { status: 500 });
  }

  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" },
  });
}
