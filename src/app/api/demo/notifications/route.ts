import { NextResponse } from "next/server";
import { getDemoDb } from "@/lib/demo";
import { listNotifications, unreadNotificationCount } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public: alerts from the sample database only. */
export async function GET() {
  const database = getDemoDb();
  return NextResponse.json({
    notifications: listNotifications(30, database),
    unread: unreadNotificationCount(database),
  });
}
