import { WEBINAR_TAG as AI_OPERATOR_TAG } from "@/app/webinar-ai-operator/data";
import { WEBINAR_TAG as BEST_KNOWN_BRAND_TAG } from "@/app/webinar-best-known-brand/data";
import { ghlConfig, syncWebinarRegistrationToGhl } from "@/lib/ghl";
import { sendWebinarConfirmation } from "@/lib/webinar-confirmation";
import {
  buildWebinarPayload,
  clientIp,
  seatDecision,
  validateWebinarRegistration,
  webinarRateLimiter,
  type WebinarPayload,
  type WebinarRegistrationId,
} from "@/lib/webinar-register";
import { forwardWebinarRegistration, webhookDestinations } from "@/lib/webinar-webhook";
import { SEAT_CAP } from "@/components/webinar/types";
import { NextResponse } from "next/server";

const TAGS = {
  "ai-operator": AI_OPERATOR_TAG,
  "best-known-brand": BEST_KNOWN_BRAND_TAG,
} as const satisfies Record<WebinarRegistrationId, string>;

type PeopleList = {
  meta?: { total_count?: unknown; total?: unknown };
  _metadata?: { total?: unknown; total_count?: unknown };
  total_count?: unknown;
  total?: unknown;
  people?: unknown;
};

type SureSendResult =
  | { ok: true; already: boolean }
  | { ok: false; error: "full" | "failed" | "unknown" };

function notConnected() {
  return NextResponse.json(
    { error: "not_connected", message: "Registration is not connected yet" },
    { status: 503 },
  );
}

function readCount(json: PeopleList | null) {
  const raw =
    json?.meta?.total_count ??
    json?.meta?.total ??
    json?._metadata?.total_count ??
    json?._metadata?.total ??
    json?.total_count ??
    json?.total;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string" && raw.trim() !== "" && Number.isFinite(Number(raw))) return Number(raw);
  return null;
}

function personEmails(person: Record<string, unknown>) {
  const found: string[] = [];
  if (typeof person.email === "string") found.push(person.email);
  if (Array.isArray(person.emails)) {
    for (const item of person.emails) {
      if (typeof item === "string") found.push(item);
      else if (item && typeof item === "object" && typeof (item as { value?: unknown }).value === "string") {
        found.push((item as { value: string }).value);
      }
    }
  }
  return found.map((value) => value.trim().toLowerCase());
}

function personHasTag(person: Record<string, unknown>, tag: string) {
  if (!Array.isArray(person.tags)) return false;
  const want = tag.toLowerCase();
  return person.tags.some((item) => String(item).trim().toLowerCase() === want);
}

/**
 * Seat count is the SureSend people total for this tag (GET /people?tag=).
 * That total exists only when SURESEND_API_KEY is set. Webhook-only mode has
 * no shared counter, so the cap is not enforced there.
 * "unknown" means the count could not be read. Callers must not write anywhere
 * in that case, so a failed count cannot bypass the cap.
 */
async function registerInSureSend(input: {
  key: string;
  first: string;
  last: string;
  email: string;
  phone: string;
  tag: string;
}): Promise<SureSendResult> {
  const base = (process.env.SURESEND_API_BASE || "https://api.suresend.ai/api/partner").replace(/\/$/, "");
  const headers = {
    Authorization: `Bearer ${input.key}`,
    "Content-Type": "application/json",
  };

  const counted = await fetch(`${base}/people?tag=${encodeURIComponent(input.tag)}&limit=1`, {
    headers,
    cache: "no-store",
  });
  const countedJson = (await counted.json().catch(() => null)) as PeopleList | null;
  const taken = counted.ok ? readCount(countedJson) : null;

  let already = false;
  if (taken !== null && taken >= SEAT_CAP) {
    const lookup = await fetch(`${base}/people?email=${encodeURIComponent(input.email)}&limit=25`, {
      headers,
      cache: "no-store",
    });
    const lookupJson = (await lookup.json().catch(() => null)) as PeopleList | null;
    const people = Array.isArray(lookupJson?.people) ? lookupJson.people : [];
    already = people.some((item) => {
      if (!item || typeof item !== "object") return false;
      const person = item as Record<string, unknown>;
      return personEmails(person).includes(input.email.toLowerCase()) && personHasTag(person, input.tag);
    });
  }

  const decision = seatDecision(taken, SEAT_CAP, already);
  if (decision === "unknown") return { ok: false, error: "unknown" };
  if (decision === "full") return { ok: false, error: "full" };
  if (decision === "already") return { ok: true, already: true };

  const createBody: Record<string, unknown> = {
    firstName: input.first,
    lastName: input.last,
    emails: [{ value: input.email, isPrimary: true }],
    tags: [input.tag],
  };
  if (input.phone) {
    createBody.phones = [{ value: input.phone, type: "mobile", isPrimary: true }];
  }

  const created = await fetch(`${base}/people`, {
    method: "POST",
    headers,
    body: JSON.stringify(createBody),
  });
  const createdJson = (await created.json().catch(() => ({}))) as { id?: string };
  if (!created.ok || !createdJson.id) return { ok: false, error: "failed" };

  const updated = await fetch(`${base}/people/${createdJson.id}?mergeTags=true`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ tags: [input.tag], mergeTags: true }),
  });
  if (!updated.ok) return { ok: false, error: "failed" };
  return { ok: true, already: false };
}

/**
 * Mirror the registration into GoHighLevel. Returns true only when the contact
 * was saved and tagged. Skips quietly (false) with no GHL token. A failure is
 * logged inside lib/ghl.ts and must never fail the visitor's registration
 * while another destination (SureSend or the Sheet webhook) accepted it.
 */
async function syncGhl(payload: WebinarPayload): Promise<boolean> {
  try {
    const result = await syncWebinarRegistrationToGhl(payload);
    return result.ok;
  } catch {
    console.error("webinar ghl sync crashed", { webinar: payload.webinar });
    return false;
  }
}

export async function POST(request: Request) {
  if (webinarRateLimiter.limit(clientIp(request))) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = validateWebinarRegistration(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: "Missing fields", field: parsed.field, message: parsed.message },
      { status: 400 },
    );
  }
  if (parsed.honeypot) return NextResponse.json({ ok: true });

  const webhookUrl = process.env.WEBINAR_WEBHOOK_URL;
  const webhooks = webhookDestinations(webhookUrl);
  const sureSendKey = process.env.SURESEND_API_KEY?.trim() || "";
  const ghlEnabled = ghlConfig() !== null;
  if (!sureSendKey && webhooks.length === 0 && !ghlEnabled) return notConnected();

  const { value } = parsed;
  const tag = TAGS[value.webinar];
  const payload = buildWebinarPayload(value, tag, new Date());

  let sureSendOk = false;
  if (sureSendKey) {
    const saved = await registerInSureSend({
      key: sureSendKey,
      first: value.firstName,
      last: value.lastName,
      email: value.email,
      phone: value.phone,
      tag,
    });
    if (!saved.ok && saved.error === "full") {
      return NextResponse.json({ error: "full" }, { status: 409 });
    }
    if (!saved.ok && saved.error === "unknown") {
      console.error("webinar seat count unread", { webinar: value.webinar });
      return NextResponse.json({ error: "Registration did not save" }, { status: 502 });
    }
    if (saved.ok && saved.already) {
      // Re-sync so a missing GHL contact or tag is repaired. Never blocks success.
      await syncGhl(payload);
      await sendWebinarConfirmation({
        webinar: value.webinar,
        tag,
        email: value.email,
        firstName: value.firstName,
      });
      return NextResponse.json({ ok: true });
    }
    sureSendOk = saved.ok;
  }

  // GHL runs beside the Sheet webhook. Its tags start the reminder workflows.
  const ghlPromise = syncGhl(payload);

  let webhookOk = false;
  if (webhooks.length > 0) {
    const forwarded = await forwardWebinarRegistration(payload, {
      webhookUrl,
      secret: process.env.WEBINAR_WEBHOOK_SECRET,
    });
    webhookOk = forwarded.ok;
    if (!webhookOk) {
      console.error("webinar webhook rejected", {
        webinar: value.webinar,
        accepted: forwarded.accepted,
        failed: forwarded.failed,
      });
    }
  }

  const ghlOk = await ghlPromise;

  if (!sureSendOk && !webhookOk && !ghlOk) {
    return NextResponse.json({ error: "Registration did not save" }, { status: 502 });
  }

  await sendWebinarConfirmation({
    webinar: value.webinar,
    tag,
    email: value.email,
    firstName: value.firstName,
  });
  return NextResponse.json({ ok: true });
}
