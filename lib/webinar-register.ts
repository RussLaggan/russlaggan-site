/**
 * Shared rules for the existing December 14 registration form.
 * WEBINAR_CONSENT_TEXT is the line under the phone field. Edit it here.
 */

export const WEBINAR_CONSENT_TEXT =
  "By registering, you agree to receive emails and text messages about this webinar from Russ Laggan. Message and data rates may apply. Reply STOP to opt out.";

export const WEBINAR_IDS = ["ai-operator", "best-known-brand"] as const;

export type WebinarRegistrationId = (typeof WEBINAR_IDS)[number];

export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type UtmKey = (typeof UTM_KEYS)[number];

export const WEBINAR_PAYLOAD_KEYS = [
  "submittedAt",
  "webinar",
  "tag",
  "name",
  "firstName",
  "lastName",
  "email",
  "phone",
  "consentText",
  "pageUrl",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "referrer",
] as const;

export type WebinarPayloadKey = (typeof WEBINAR_PAYLOAD_KEYS)[number];

export type WebinarPayload = Record<WebinarPayloadKey, string> & {
  webinar: WebinarRegistrationId;
};

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
const NAME_PATTERN = /^[\p{L}][\p{L}\p{M}'’.\- ]*$/u;
const PHONE_PATTERN = /^\+?[0-9().\-\s]+$/;

export type RegistrationField = "first" | "last" | "email" | "phone" | "webinar";

export type CleanRegistration = {
  webinar: WebinarRegistrationId;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  pageUrl: string;
  referrer: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
};

export type ValidationResult =
  | { ok: true; honeypot: true }
  | { ok: true; honeypot: false; value: CleanRegistration }
  | { ok: false; field: RegistrationField; message: string };

function asRecord(input: unknown): Record<string, unknown> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  return input as Record<string, unknown>;
}

function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed || trimmed.length > 80) return null;
  if (!NAME_PATTERN.test(trimmed)) return null;
  return trimmed;
}

function cleanEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254) return null;
  if (!EMAIL_PATTERN.test(trimmed)) return null;
  return trimmed;
}

export function isPlausiblePhone(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 40) return false;
  if (!PHONE_PATTERN.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "").length;
  return digits >= 10 && digits <= 15;
}

function cleanPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!isPlausiblePhone(trimmed)) return null;
  return trimmed;
}

function cleanUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 2000);
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    if (url.username || url.password) return "";
    return url.toString();
  } catch {
    return "";
  }
}

function cleanUtm(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 200);
}

function webinarId(value: unknown): WebinarRegistrationId | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed === "ai-operator" || trimmed === "best-known-brand") return trimmed;
  return null;
}

export function validateWebinarRegistration(input: unknown): ValidationResult {
  const record = asRecord(input);
  if (!record) return { ok: false, field: "webinar", message: "Missing fields" };

  const company = record.company ?? record.website;
  if (typeof company === "string" && company.trim() !== "") {
    return { ok: true, honeypot: true };
  }

  const webinar = webinarId(record.webinar);
  if (!webinar) return { ok: false, field: "webinar", message: "Missing fields" };

  const firstName = cleanName(record.firstName ?? record.first);
  if (!firstName) {
    const raw = record.firstName ?? record.first;
    const message = typeof raw !== "string" || raw.trim() === "" ? "Enter your first name." : "Enter a first name using letters.";
    return { ok: false, field: "first", message };
  }
  const lastName = cleanName(record.lastName ?? record.last);
  if (!lastName) {
    const raw = record.lastName ?? record.last;
    const message = typeof raw !== "string" || raw.trim() === "" ? "Enter your last name." : "Enter a last name using letters.";
    return { ok: false, field: "last", message };
  }
  const email = cleanEmail(record.email);
  if (!email) return { ok: false, field: "email", message: "Enter a valid email address." };
  const phone = cleanPhone(record.phone);
  if (!phone) {
    const raw = record.phone;
    const message =
      typeof raw !== "string" || raw.trim() === "" ? "Enter your phone number." : "Enter a phone number with 10 to 15 digits.";
    return { ok: false, field: "phone", message };
  }

  return {
    ok: true,
    honeypot: false,
    value: {
      webinar,
      firstName,
      lastName,
      email,
      phone,
      pageUrl: cleanUrl(record.pageUrl),
      referrer: cleanUrl(record.referrer),
      utm_source: cleanUtm(record.utm_source),
      utm_medium: cleanUtm(record.utm_medium),
      utm_campaign: cleanUtm(record.utm_campaign),
      utm_content: cleanUtm(record.utm_content),
      utm_term: cleanUtm(record.utm_term),
    },
  };
}

export function buildWebinarPayload(value: CleanRegistration, tag: string, submittedAt: Date): WebinarPayload {
  return {
    submittedAt: submittedAt.toISOString(),
    webinar: value.webinar,
    tag,
    name: `${value.firstName} ${value.lastName}`,
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
    phone: value.phone,
    consentText: WEBINAR_CONSENT_TEXT,
    pageUrl: value.pageUrl,
    utm_source: value.utm_source,
    utm_medium: value.utm_medium,
    utm_campaign: value.utm_campaign,
    utm_content: value.utm_content,
    utm_term: value.utm_term,
    referrer: value.referrer,
  };
}

/**
 * The 100-seat cap is this decision applied to a SureSend tag count.
 * `taken` is null when that count could not be read.
 * There is no other counter. Without SureSend, callers do not have a `taken`.
 */
export function seatDecision(
  taken: number | null,
  cap: number,
  alreadyRegistered: boolean,
): "open" | "full" | "already" | "unknown" {
  if (taken === null) return "unknown";
  if (taken < cap) return "open";
  return alreadyRegistered ? "already" : "full";
}

type Bucket = { count: number; resetAt: number };

export function createRateLimiter(limit = 8, windowMs = 10 * 60 * 1000) {
  const buckets = new Map<string, Bucket>();
  return {
    /** True when this IP should be rejected. Best effort per server instance. */
    limit(ip: string, now = Date.now()): boolean {
      const key = ip.trim() || "unknown";
      const current = buckets.get(key);
      if (!current || now >= current.resetAt) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        if (buckets.size > 5000) {
          for (const [id, bucket] of buckets) {
            if (now >= bucket.resetAt) buckets.delete(id);
          }
        }
        return false;
      }
      current.count += 1;
      return current.count > limit;
    },
  };
}

export const webinarRateLimiter = createRateLimiter();

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  const ip = first || request.headers.get("x-real-ip")?.trim() || "unknown";
  return ip.slice(0, 64);
}
