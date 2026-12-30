import { NextRequest, NextResponse } from "next/server";
import {
  getScoringWeights,
  saveScoringWeights,
  resetScoringWeights,
  rescoreAllLeads,
} from "@/lib/repo";
import { DEFAULT_WEIGHTS, maxScoreFor } from "@/lib/scoring";
import { sanitizeWeights } from "@/lib/rubric";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const weights = getScoringWeights();
  return NextResponse.json({
    weights,
    defaults: DEFAULT_WEIGHTS,
    maxScore: maxScoreFor(weights),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.action === "reset") {
      resetScoringWeights();
      const summary = rescoreAllLeads(DEFAULT_WEIGHTS);
      return NextResponse.json({
        ok: true,
        weights: DEFAULT_WEIGHTS,
        maxScore: maxScoreFor(DEFAULT_WEIGHTS),
        summary,
      });
    }

    const weights = sanitizeWeights(body.weights);
    saveScoringWeights(weights);
    const summary = rescoreAllLeads(weights);

    return NextResponse.json({
      ok: true,
      weights,
      maxScore: maxScoreFor(weights),
      summary,
    });
  } catch (err) {
    console.error("[/api/crm/rubric] error", err);
    return NextResponse.json(
      { error: "Could not save the rubric." },
      { status: 500 }
    );
  }
}
