/**
 * Optional real-world integrations. Every function here is best-effort and
 * env-gated: if the relevant env var isn't set, it no-ops silently so the app
 * runs perfectly with zero configuration. Set the vars to go live.
 *
 *   RESEND_API_KEY + RESEND_FROM   → real confirmation emails
 *   SLACK_WEBHOOK_URL              → real Slack alerts for hot leads
 *   N8N_WEBHOOK_URL                → fire events into an n8n workflow
 */

function gmailEnabled(): boolean {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}
function resendEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
}
export function emailEnabled(): boolean {
  return gmailEnabled() || resendEnabled();
}

/**
 * Send an email. Prefers Gmail SMTP (sends to ANY recipient, no domain needed),
 * falls back to Resend, and finally no-ops with a log. Returns true if sent.
 */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  if (gmailEnabled()) return sendViaGmail(input);
  if (resendEnabled()) return sendViaResend(input);
  console.log(`[foyer] (email mock) → ${input.to}: ${input.subject}`);
  return false;
}

async function sendViaGmail(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  try {
    const nodemailer = (await import("nodemailer")).default;
    // Some local networks (antivirus / corporate proxies) intercept TLS, which
    // breaks cert verification. EMAIL_TLS_INSECURE=true relaxes it for this one
    // connection. Leave it unset in any real deployment.
    const insecureTls = process.env.EMAIL_TLS_INSECURE === "true";
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.GMAIL_USER,
        pass: (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, ""),
      },
      ...(insecureTls ? { tls: { rejectUnauthorized: false } } : {}),
    });
    const fromName = process.env.EMAIL_FROM_NAME || "Foyer";
    await transporter.sendMail({
      from: `${fromName} <${process.env.GMAIL_USER}>`,
      to: input.to,
      subject: input.subject,
      html: input.html,
    });
    console.log(`[foyer] email sent (gmail) → ${input.to}`);
    return true;
  } catch (err) {
    console.error("[foyer] Gmail send failed", err);
    return false;
  }
}

async function sendViaResend(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM,
        to: input.to,
        subject: input.subject,
        html: input.html,
      }),
    });
    if (!res.ok) {
      console.error("[foyer] Resend error", res.status, await res.text());
      return false;
    }
    console.log(`[foyer] email sent (resend) → ${input.to}`);
    return true;
  } catch (err) {
    console.error("[foyer] Resend send failed", err);
    return false;
  }
}

export async function sendBookingConfirmation(input: {
  to: string;
  name: string;
  slotLabel: string;
}): Promise<boolean> {
  return sendEmail({
    to: input.to,
    subject: `Your Foyer demo is confirmed — ${input.slotLabel}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto">
        <h2 style="color:#7c3aed">You're booked, ${escapeHtml(input.name)}! 🎉</h2>
        <p>Your Foyer demo is confirmed for:</p>
        <p style="font-size:18px;font-weight:600">${escapeHtml(input.slotLabel)}</p>
        <p>We'll send a calendar invite shortly. Can't wait to show you Foyer in action.</p>
        <p style="color:#888;font-size:12px">— The Foyer team</p>
      </div>`,
  });
}

export async function sendNurtureResource(input: {
  to: string;
  resourceTitle: string;
  resourceDescription: string;
  resourceUrl: string;
}): Promise<boolean> {
  // NEXT_PUBLIC_SITE_URL should be the deployed origin so emailed links work
  // for recipients; localhost is only right during local development.
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  const absoluteUrl = input.resourceUrl.startsWith("http")
    ? input.resourceUrl
    : `${base}${input.resourceUrl}`;
  return sendEmail({
    to: input.to,
    subject: `${input.resourceTitle} — here's your copy`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto">
        <h2 style="color:#7c3aed">Here's what you asked for 📘</h2>
        <p style="font-size:18px;font-weight:600">${escapeHtml(input.resourceTitle)}</p>
        <p>${escapeHtml(input.resourceDescription)}</p>
        <p><a href="${absoluteUrl}" style="color:#7c3aed;font-weight:600">Read it here →</a></p>
        <p style="color:#888;font-size:12px">— The Foyer team</p>
      </div>`,
  });
}

/** Post a hot-lead alert to a real Slack Incoming Webhook, if configured. */
export async function notifyHotLead(title: string, body: string): Promise<boolean> {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return false;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: `*${title}*\n${body}` }),
    });
    return true;
  } catch (err) {
    console.error("[foyer] Slack webhook failed", err);
    return false;
  }
}

/** Fire an arbitrary event payload into an n8n workflow, if configured. */
export async function triggerN8n(
  event: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return false;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, ...payload }),
    });
    return true;
  } catch (err) {
    console.error("[foyer] n8n webhook failed", err);
    return false;
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
