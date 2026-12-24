import { NextResponse, type NextRequest } from "next/server";

// Must match SESSION_COOKIE in src/lib/auth.ts (not imported: that module is server-only).
const SESSION_COOKIE = "session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Optimistic check only: dashboard pages and actions verify the session and role against the database.
  if (pathname !== "/dashboard/login" && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/dashboard/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
