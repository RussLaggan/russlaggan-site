/**
 * Contact form delivery through Resend.
 *
 * The route used to POST to CONTACT_WEBHOOK_URL, the Apps Script in
 * ops/contact.gs. That variable is not set in Vercel, so visitors got
 * "Mailbox is not connected". The script mailed russ@russlaggan.com and
 * brett@brettkmoore.com, with reply-to set to the person who wrote in.
 * This sends that same message through the Resend API.
 *
 * Success means Resend accepted the email. A missing key or a rejected
 * send stays a failure, and the dialog keeps its existing error line.
 */

export const RESEND_EMAILS_URL = "https://api.resend.com/emails";
export const DEFAULT_CONTACT_FROM = "Russ Laggan <russ@send.russlaggan.com>";
export const DEFAULT_CONTACT_TO = ["russ@russlaggan.com", "brett@brettkmoore.com"];

const MAX_NAME = 80;
const MAX_EMAIL = 254;
const MAX_PHONE = 40;
const MAX_INTEREST = 200;
const MAX_PAGE = 300;
const MAX_MESSAGE = 5000;
const MAX_FROM = 320;

export type ContactValue = {
  first: string;
  last: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  page: string;
};

export type ContactEnv = {
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  CONTACT_TO_EMAIL?: string;
};

export type ContactResult = {
  status: number;
  body: { ok: true } | { error: string };
};

export function contactEnvFromProcess(): ContactEnv {
  return {
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
    CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
  };
}

function isRecord(input: unknown): input is Record<string, unknown> {
  return !!input && typeof input === "object" && !Array.isArray(input);
}

function cleanLine(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, MAX_MESSAGE);
}

/** An address we can put in reply-to or the recipient list without breaking the header. */
export function usableEmail(value: string): boolean {
  if (!value || value.length > MAX_EMAIL) return false;
  if (/[\s\u0000-\u001F\u007F<>]/.test(value)) return false;
  const at = value.indexOf("@");
  return at > 0 && at === value.lastIndexOf("@") && at < value.length - 1;
}

function cleanEmail(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return usableEmail(trimmed) ? trimmed : "";
}

export type ContactDecision =
  | { ok: true; honeypot: true }
  | { ok: true; honeypot: false; value: ContactValue }
  | { ok: false; status: 400; error: "Missing fields" };

/**
 * Same acceptance rules as the previous route: a missing body or a filled
 * Company field is swallowed, and first name, last name, and an email that
 * contains @ are required.
 */
export function validateContact(input: unknown): ContactDecision {
  if (!input) return { ok: true, honeypot: true };
  if (!isRecord(input)) return { ok: false, status: 400, error: "Missing fields" };
  if (String(input.company || "").trim()) return { ok: true, honeypot: true };

  const first = cleanLine(input.first, MAX_NAME);
  const last = cleanLine(input.last, MAX_NAME);
  const email = cleanEmail(input.email);
  if (!first || !last || !email) return { ok: false, status: 400, error: "Missing fields" };

  return {
    ok: true,
    honeypot: false,
    value: {
      first,
      last,
      email,
      phone: cleanLine(input.phone, MAX_PHONE),
      interest: cleanLine(input.interest, MAX_INTEREST) || "Inquiry",
      message: cleanMessage(input.message),
      page: cleanLine(input.page, MAX_PAGE),
    },
  };
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderContactEmail(value: ContactValue): { subject: string; text: string; html: string } {
  const name = `${value.first} ${value.last}`;
  const subject = `Russ Laggan site: ${value.interest} from ${name}`;
  const text = [
    `Name: ${name}`,
    `Email: ${value.email}`,
    `Phone: ${value.phone}`,
    `Interest: ${value.interest}`,
    `Page: ${value.page}`,
    "",
    value.message,
  ].join("\n");
  const html = [
    "<!DOCTYPE html>",
    '<html lang="en"><body style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#18181b;">',
    `<p>Name: ${escapeHtml(name)}<br>Email: ${escapeHtml(value.email)}<br>Phone: ${escapeHtml(value.phone)}<br>Interest: ${escapeHtml(value.interest)}<br>Page: ${escapeHtml(value.page)}</p>`,
    `<p style="white-space:pre-wrap;">${escapeHtml(value.message)}</p>`,
    "</body></html>",
  ].join("");
  return { subject, text, html };
}

function contactFrom(raw: string | undefined): string | null {
  const value = raw?.trim() ?? "";
  if (!value) return DEFAULT_CONTACT_FROM;
  if (value.length > MAX_FROM) return null;
  if (/[\u0000-\u001F\u007F]/.test(value) || !value.includes("@")) return null;
  return value;
}

function contactRecipients(raw: string | undefined): string[] {
  const value = raw?.trim() ?? "";
  if (!value) return [...DEFAULT_CONTACT_TO];
  const list = value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!list.length || list.some((item) => !usableEmail(item))) {
    console.error("contact recipient override ignored");
    return [...DEFAULT_CONTACT_TO];
  }
  return list;
}

type SendOutcome = { ok: true } | { ok: false; status: 502 | 503; error: string };

export async function deliverContact(
  value: ContactValue,
  options: { env: ContactEnv; fetchImpl?: typeof fetch },
): Promise<SendOutcome> {
  const apiKey = options.env.RESEND_API_KEY?.trim() || "";
  const from = contactFrom(options.env.EMAIL_FROM);
  if (!apiKey || !from) return { ok: false, status: 503, error: "Mailbox is not connected" };

  const rendered = renderContactEmail(value);
  const fetchImpl = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(RESEND_EMAILS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: contactRecipients(options.env.CONTACT_TO_EMAIL),
        reply_to: value.email,
        subject: rendered.subject,
        text: rendered.text,
        html: rendered.html,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    console.error("contact email failed", { status: 0 });
    return { ok: false, status: 502, error: "Mail did not send" };
  }

  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    console.error("contact email failed", { status: response.status });
    return { ok: false, status: 502, error: "Mail did not send" };
  }

  const data = (await response.json().catch(() => null)) as { id?: unknown } | null;
  if (!data || typeof data.id !== "string" || !data.id) {
    console.error("contact email failed", { status: response.status });
    return { ok: false, status: 502, error: "Mail did not send" };
  }
  return { ok: true };
}

export async function handleContactSubmission(
  input: unknown,
  options: { env: ContactEnv; fetchImpl?: typeof fetch },
): Promise<ContactResult> {
  const parsed = validateContact(input);
  if (!parsed.ok) return { status: parsed.status, body: { error: parsed.error } };
  if (parsed.honeypot) return { status: 200, body: { ok: true } };

  const sent = await deliverContact(parsed.value, options);
  if (!sent.ok) return { status: sent.status, body: { error: sent.error } };
  return { status: 200, body: { ok: true } };
}
