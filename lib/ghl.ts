/**
 * Push webinar registrants into GoHighLevel (HighLevel API v2 endpoints).
 *
 * Why this exists: the reminder workflows in Russ's GHL sub-account start on
 * the "Tag Added" trigger. A contact only gets those tags if something puts
 * them there, so every accepted registration is mirrored here.
 *
 * Rules this file follows:
 * - Upsert the contact WITHOUT `tags`. On an existing contact the upsert tags
 *   list REPLACES every tag the contact has, which would wipe the other
 *   webinar's tag. Tags go in through POST /contacts/{id}/tags instead, which
 *   only adds, and is what fires "Tag Added".
 * - Never throw. A GHL problem must not fail the visitor's registration, so
 *   every failure is logged (no personal data) and reported as { ok: false }.
 * - No token in the environment means GHL is off. Skip quietly.
 */

export const GHL_BASE_URL = "https://services.leadconnectorhq.com";
export const GHL_DEFAULT_LOCATION_ID = "sJdwN77dRMcVh5xQgFP0";
export const GHL_DEFAULT_API_VERSION = "2021-07-28";
export const GHL_SOURCE = "russlaggan.com webinar";

/**
 * Contact custom fields in location sJdwN77dRMcVh5xQgFP0 (read from the
 * GHL API on 2026-12-11). Ids are sent; keys are listed for reference only.
 */
export const GHL_CUSTOM_FIELDS = {
  consentText: { id: "09comUKhC0R93TEcW4r7", key: "contact.webinar_consent_text" },
  registrationPage: { id: "6947ofRo1CiESoAGGX5m", key: "contact.webinar_registration_page" },
  registeredAt: { id: "mvTgvYwnflNKhDw6eGRM", key: "contact.webinar_registered_at" },
} as const;

export type GhlRegistration = {
  webinar: string;
  tag: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  consentText: string;
  pageUrl: string;
  submittedAt: string;
};

export type GhlConfig = {
  token: string;
  locationId: string;
  version: string;
};

export type GhlResult =
  | { ok: true; contactId: string; created: boolean }
  | { ok: false; skipped: true }
  | { ok: false; skipped: false; step: "upsert" | "tag"; status: number | "error" };

type Env = Record<string, string | undefined>;

export function ghlConfig(env: Env = process.env): GhlConfig | null {
  const token = env.GHL_PRIVATE_INTEGRATION_TOKEN?.trim();
  if (!token) return null;
  return {
    token,
    locationId: env.GHL_LOCATION_ID?.trim() || GHL_DEFAULT_LOCATION_ID,
    version: env.GHL_API_VERSION?.trim() || GHL_DEFAULT_API_VERSION,
  };
}

/**
 * GHL stores phones as E.164. The form accepts "(248) 555-0199" style input,
 * so turn 10-digit and 1+10-digit numbers into +1XXXXXXXXXX. Anything else
 * keeps a leading "+" if it had one, otherwise it is sent as digits and GHL
 * reads it using the country we send (US).
 */
export function toE164(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "";
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return digits;
}

export function buildGhlUpsertBody(registration: GhlRegistration, locationId: string) {
  const customFields = [
    { id: GHL_CUSTOM_FIELDS.consentText.id, fieldValue: registration.consentText },
    { id: GHL_CUSTOM_FIELDS.registrationPage.id, fieldValue: registration.pageUrl },
    { id: GHL_CUSTOM_FIELDS.registeredAt.id, fieldValue: registration.submittedAt },
  ];
  const body: Record<string, unknown> = {
    locationId,
    firstName: registration.firstName,
    lastName: registration.lastName,
    email: registration.email,
    source: GHL_SOURCE,
    country: "US",
    customFields,
  };
  const phone = toE164(registration.phone);
  if (phone) body.phone = phone;
  return body;
}

type SyncOptions = {
  env?: Env;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  log?: (entry: { webinar: string; step: string; status: number | "error" }) => void;
};

export async function syncWebinarRegistrationToGhl(
  registration: GhlRegistration,
  options: SyncOptions = {},
): Promise<GhlResult> {
  const config = ghlConfig(options.env ?? process.env);
  if (!config) return { ok: false, skipped: true };

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8000;
  const log =
    options.log ??
    ((entry) => {
      console.error("webinar ghl sync failed", entry);
    });
  const webinar = registration.webinar;
  const headers = {
    Authorization: `Bearer ${config.token}`,
    Version: config.version,
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  let contactId = "";
  let created = false;
  try {
    const upsert = await fetchImpl(`${GHL_BASE_URL}/contacts/upsert`, {
      method: "POST",
      headers,
      body: JSON.stringify(buildGhlUpsertBody(registration, config.locationId)),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!upsert.ok) {
      log({ webinar, step: "upsert", status: upsert.status });
      return { ok: false, skipped: false, step: "upsert", status: upsert.status };
    }
    const json = (await upsert.json().catch(() => null)) as { new?: unknown; contact?: { id?: unknown } } | null;
    contactId = typeof json?.contact?.id === "string" ? json.contact.id : "";
    created = json?.new === true;
    if (!contactId) {
      log({ webinar, step: "upsert", status: upsert.status });
      return { ok: false, skipped: false, step: "upsert", status: upsert.status };
    }
  } catch {
    log({ webinar, step: "upsert", status: "error" });
    return { ok: false, skipped: false, step: "upsert", status: "error" };
  }

  try {
    const tagged = await fetchImpl(`${GHL_BASE_URL}/contacts/${encodeURIComponent(contactId)}/tags`, {
      method: "POST",
      headers,
      body: JSON.stringify({ tags: [registration.tag] }),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!tagged.ok) {
      log({ webinar, step: "tag", status: tagged.status });
      return { ok: false, skipped: false, step: "tag", status: tagged.status };
    }
  } catch {
    log({ webinar, step: "tag", status: "error" });
    return { ok: false, skipped: false, step: "tag", status: "error" };
  }

  return { ok: true, contactId, created };
}
