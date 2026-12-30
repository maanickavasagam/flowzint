import { NextRequest, NextResponse } from "next/server";
import { getDemoDb } from "@/lib/demo";
import { rescoreAllLeads } from "@/lib/repo";
import { sanitizeWeights } from "@/lib/rubric";
import { DEFAULT_WEIGHTS, maxScoreFor } from "@/lib/scoring";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public: preview how a rubric would re-score the sample leads. Saves nothing. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const weights =
    body?.action === "reset" ? DEFAULT_WEIGHTS : sanitizeWeights(body?.weights);
  return NextResponse.json({
    ok: true,
    weights,
    maxScore: maxScoreFor(weights),
    summary: rescoreAllLeads(weights, getDemoDb(), true),
  });
}
