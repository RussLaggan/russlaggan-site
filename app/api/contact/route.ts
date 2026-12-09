import { deliverContact, validateContact } from "@/lib/contact-mail";
import { resendMailerFromEnv } from "@/lib/webinar-events";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = validateContact(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  if (parsed.honeypot) return NextResponse.json({ ok: true });

  const result = await deliverContact(parsed.value, {
    mailer: resendMailerFromEnv(),
    webhookUrl: process.env.CONTACT_WEBHOOK_URL,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}
