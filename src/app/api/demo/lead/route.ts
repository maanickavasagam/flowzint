import { NextRequest, NextResponse } from "next/server";
import { getDemoDb } from "@/lib/demo";
import { getLeadDetail } from "@/lib/repo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public: lead detail from the sample database only. */
export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Missing id." }, { status: 400 });
  }
  const detail = getLeadDetail(id, getDemoDb());
  if (!detail) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json(detail);
}
