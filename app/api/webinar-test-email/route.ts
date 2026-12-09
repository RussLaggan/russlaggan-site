import {
  cleanSampleName,
  eventForQuery,
  headerSecretMatches,
  resendMailerFromEnv,
  sendWebinarSample,
  type WebinarEmailKind,
} from "@/lib/webinar-events";
import { clientIp, createRateLimiter } from "@/lib/webinar-register";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const limiter = createRateLimiter(8, 10 * 60 * 1000);
const KINDS = new Set<WebinarEmailKind>(["confirmation", "day-before", "hour-before"]);
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

/**
 * Sends one sample webinar email. It does not write a registration row.
 * Reminder samples go out immediately. They are not scheduled.
 * Header: x-test-email-secret must match TEST_EMAIL_SECRET.
 */
export async function POST(request: Request) {
  if (!headerSecretMatches(request.headers.get("x-test-email-secret"), process.env.TEST_EMAIL_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (limiter.limit(clientIp(request))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const record = body && typeof body === "object" && !Array.isArray(body) ? body : null;
  const event = eventForQuery(typeof record?.event === "string" ? record.event : null);
  if (!event) return NextResponse.json({ error: "Unknown event" }, { status: 400 });

  const kindRaw = typeof record?.kind === "string" && record.kind.trim() ? record.kind.trim() : "confirmation";
  if (!KINDS.has(kindRaw as WebinarEmailKind)) {
    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  }
  const kind = kindRaw as WebinarEmailKind;
  const to = typeof record?.to === "string" ? record.to.trim() : "";
  if (!to || to.length > 254 || !EMAIL_PATTERN.test(to)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const mailer = resendMailerFromEnv();
  if (!mailer) return NextResponse.json({ error: "Mailbox is not connected" }, { status: 503 });

  const result = await sendWebinarSample({
    event,
    to,
    firstName: cleanSampleName(record?.firstName) || "Russ",
    kind,
    origin: new URL(request.url).origin,
    mailer,
  });
  const sent = result.sent[0];
  if (!sent) return NextResponse.json({ error: "Mail did not send" }, { status: 502 });
  return NextResponse.json({ ok: true, id: sent.id, event: event.id, kind: sent.kind, subject: sent.subject });
}
