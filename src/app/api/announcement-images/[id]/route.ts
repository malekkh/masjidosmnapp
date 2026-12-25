import { getProfileWithRole } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isUuid } from "@/lib/uuid";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return new Response(null, { status: 404 });

  const [image] = await sql<{ data: Buffer; published: boolean }[]>`
    select i.data, a.published
    from announcement_images i join announcements a on a.id = i.announcement_id
    where i.id = ${id}
  `;
  // Posters of drafts are only visible to admins, who preview them in the dashboard.
  if (!image || (!image.published && !(await getProfileWithRole("admin")))) {
    return new Response(null, { status: 404 });
  }

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      // A new upload gets a new id, so a published image never changes under the same URL.
      "Cache-Control": image.published ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  });
}
