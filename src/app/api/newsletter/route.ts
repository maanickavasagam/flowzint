import { NextRequest, NextResponse } from "next/server";
import {
  upsertContact,
  getContactByEmail,
  completeContact,
  getSession,
  updateSession,
  logEvent,
} from "@/lib/repo";
import { sendNurtureResource, triggerN8n } from "@/lib/integrations";
import type { QualificationState } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseState(json: string | undefined): Partial<QualificationState> {
  try {
    return json ? JSON.parse(json) : {};
  } catch {
    return {};
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, name, sessionId, resource } = body;
    if (!email) {
      return NextResponse.json({ error: "Email required." }, { status: 400 });
    }

    // Everything the chat already learned about this visitor — so the CRM row
    // is complete (name, company, industry, size), not just a bare email.
    const session = sessionId ? getSession(sessionId) : undefined;
    const state = parseState(session?.qualification);
    const fields = {
      name: name ?? state.name ?? null,
      company: state.company ?? null,
      industry: state.industry ?? null,
      companySize: state.companySize ?? null,
    };

    // Prefer enriching an existing row over creating a duplicate:
    // 1. a contact already using this email, else
    // 2. the chat session's contact (created before they shared an email), else
    // 3. a fresh contact.
    const byEmail = getContactByEmail(email);
    const contact = byEmail
      ? completeContact(byEmail.id, fields)
      : session?.contact_id
        ? completeContact(session.contact_id, { email, ...fields })
        : upsertContact({ email, ...fields });

    if (session) {
      updateSession(session.id, {
        contact_id: contact.id,
        status: "nurture",
      });
      logEvent({
        sessionId: session.id,
        type: "nurture_sent",
        meta: { newsletter: true },
      });
    }

    // Best-effort real-world side effects (no-op unless email is configured).
    const emailed = await sendNurtureResource({
      to: email,
      resourceTitle: resource?.title || "The Inbound Conversion Playbook",
      resourceDescription:
        resource?.description ||
        "Our best conversion playbook, straight to your inbox.",
      resourceUrl: resource?.url || "/docs/inbound-conversion-playbook",
    });
    void triggerN8n("nurture_subscribed", {
      email,
      name: fields.name,
      sessionId: sessionId ?? null,
    });

    return NextResponse.json({ ok: true, emailed });
  } catch (err) {
    console.error("[/api/newsletter] error", err);
    return NextResponse.json({ error: "Failed." }, { status: 500 });
  }
}
