import { WEBINAR_TAG as AI_OPERATOR_TAG } from "@/app/webinar-ai-operator/data";
import { WEBINAR_TAG as BEST_KNOWN_BRAND_TAG } from "@/app/webinar-best-known-brand/data";
import { sendWebinarConfirmation } from "@/lib/webinar-confirmation";
import {
  buildWebinarPayload,
  clientIp,
  validateWebinarRegistration,
  webinarRateLimiter,
  type WebinarRegistrationId,
} from "@/lib/webinar-register";
import { forwardWebinarRegistration, webhookDestinations } from "@/lib/webinar-webhook";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const TAGS = {
  "ai-operator": AI_OPERATOR_TAG,
  "best-known-brand": BEST_KNOWN_BRAND_TAG,
} as const satisfies Record<WebinarRegistrationId, string>;

function notConnected() {
  return NextResponse.json(
    { error: "not_connected", message: "Registration is not connected yet" },
    { status: 503 },
  );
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
  if (webhooks.length === 0) return notConnected();

  const { value } = parsed;
  const tag = TAGS[value.webinar];
  const payload = buildWebinarPayload(value, tag, new Date());
  const forwarded = await forwardWebinarRegistration(payload, {
    webhookUrl,
    secret: process.env.WEBINAR_WEBHOOK_SECRET,
  });
  if (!forwarded.ok) {
    console.error("webinar webhook rejected", {
      webinar: value.webinar,
      accepted: forwarded.accepted,
      failed: forwarded.failed,
    });
    return NextResponse.json({ error: "Registration did not save" }, { status: 502 });
  }

  try {
    await sendWebinarConfirmation({
      webinar: value.webinar,
      email: value.email,
      firstName: value.firstName,
      origin: new URL(request.url).origin,
    });
  } catch {
    console.warn("webinar email failed", { webinar: value.webinar, reason: "exception" });
  }

  return NextResponse.json({ ok: true });
}
