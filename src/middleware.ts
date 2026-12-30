import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE, verifySession } from "@/lib/auth";

/**
 * Gate the internal dashboards. Anyone can browse the marketing site and use
 * the chatbot, but /crm, /analytics and /rubric require an admin session.
 * Unauthenticated visitors are redirected to /login (with a ?next= so they
 * land back where they were headed after signing in).
 *
 * The APIs behind those dashboards return visitor details, so they need the
 * same session and answer 401 without one. The public demo lives at /demo and
 * /api/demo, which only ever read sample data.
 */
export async function middleware(req: NextRequest) {
  const token = req.cookies.get(AUTH_COOKIE)?.value;
  const session = await verifySession(token);

  if (!session) {
    if (req.nextUrl.pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Protect the dashboard pages and the data APIs behind them.
  matcher: [
    "/crm/:path*",
    "/analytics/:path*",
    "/rubric/:path*",
    "/api/crm/:path*",
    "/api/notifications/:path*",
  ],
};
