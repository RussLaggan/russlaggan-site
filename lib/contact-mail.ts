import { createHash } from "node:crypto";

const DEFAULT_CONTACT_TO = "russ@russlaggan.com";

export type ContactMailer = (message: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  idempotencyKey?: string;
}) => Promise<{ ok: true; id: string } | { ok: false; error: string }>;

function contactInbox(): string {
  const value = process.env.CONTACT_TO_EMAIL?.trim();
  return value || DEFAULT_CONTACT_TO;
}

export type ContactValue = {
  first: string;
  last: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  page: string;
};

export type ContactValidation =
  | { ok: true; honeypot: true }
  | { ok: true; honeypot: false; value: ContactValue }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

function asRecord(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  return input as Record<string, unknown>;
}

function cleanLine(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().replace(/\s+/g, " ").slice(0, max);
}

function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, 5000);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function validateContact(input: unknown): ContactValidation {
  const record = asRecord(input);
  if (!record) return { ok: false, error: "Missing fields" };
  const company = record.company ?? record.website;
  if (typeof company === "string" && company.trim() !== "") return { ok: true, honeypot: true };

  const first = cleanLine(record.first, 80);
  const last = cleanLine(record.last, 80);
  const email = cleanLine(record.email, 254);
  if (!first || !last || !email || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Missing fields" };
  }

  return {
    ok: true,
    honeypot: false,
    value: {
      first,
      last,
      email,
      phone: cleanLine(record.phone, 40),
      interest: cleanLine(record.interest, 200) || "Inquiry",
      message: cleanMessage(record.message),
      page: cleanLine(record.page, 300),
    },
  };
}

export function renderContactEmail(value: ContactValue): { subject: string; text: string; html: string } {
  const name = `${value.first} ${value.last}`;
  const subject = `New contact form message from ${name}`;
  const phone = value.phone || "(none)";
  const page = value.page || "(not set)";
  const message = value.message || "(none)";
  const text = [subject, "", `Name: ${name}`, `Email: ${value.email}`, `Phone: ${phone}`, `Interest: ${value.interest}`, `Page: ${page}`, "", "Message:", message].join(
    "\n",
  );
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#FAF8F5;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;">
<tr><td style="height:6px;background:#F2B705;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:24px 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#2D2D2D;">
<p style="margin:0 0 8px;font-size:18px;color:#365F91;font-weight:bold;">${escapeHtml(subject)}</p>
<p style="margin:0;">Name: ${escapeHtml(name)}<br>Email: ${escapeHtml(value.email)}<br>Phone: ${escapeHtml(phone)}<br>Interest: ${escapeHtml(value.interest)}<br>Page: ${escapeHtml(page)}</p>
<p style="margin:16px 0 0;white-space:pre-wrap;">${escapeHtml(message)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  return { subject, text, html };
}

async function forwardContactWebhook(
  value: ContactValue,
  webhookUrl: string | undefined,
  fetchImpl: typeof fetch,
): Promise<void> {
  const url = webhookUrl?.trim() || "";
  if (!url) return;
  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        first: value.first,
        last: value.last,
        email: value.email,
        phone: value.phone,
        interest: value.interest,
        message: value.message,
        page: value.page,
      }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const text = await response.text();
    let accepted = response.ok;
    if (accepted && text.trim().startsWith("{")) {
      try {
        const json = JSON.parse(text) as { ok?: unknown };
        if (json && typeof json === "object" && "ok" in json) accepted = json.ok === true;
      } catch {
        accepted = false;
      }
    }
    if (!accepted) console.warn("contact webhook rejected", { status: response.status });
  } catch {
    console.warn("contact webhook failed");
  }
}

export async function deliverContact(
  value: ContactValue,
  options: { mailer: ContactMailer | null; webhookUrl?: string; fetchImpl?: typeof fetch },
): Promise<{ ok: true; id: string } | { ok: false; status: 502 | 503; error: string }> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const rendered = renderContactEmail(value);
  if (!options.mailer) {
    await forwardContactWebhook(value, options.webhookUrl, fetchImpl);
    return { ok: false, status: 503, error: "Mailbox is not connected" };
  }

  const digest = createHash("sha256")
    .update(`${value.email}\n${rendered.subject}\n${value.message}`)
    .digest("hex")
    .slice(0, 32);
  const idempotencyKey = `contact-${digest}-${Math.floor(Date.now() / 10_000)}`;
  let sent: { ok: true; id: string } | { ok: false; error: string };
  try {
    sent = await options.mailer({
      to: contactInbox(),
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      replyTo: value.email,
      idempotencyKey,
    });
  } catch {
    sent = { ok: false, error: "send failed" };
  }

  await forwardContactWebhook(value, options.webhookUrl, fetchImpl);
  if (!sent.ok) return { ok: false, status: 502, error: "Mail did not send" };
  return { ok: true, id: sent.id };
}
