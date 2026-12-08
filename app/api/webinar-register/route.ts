import { NextResponse } from "next/server";

const TAGS = {
  "ai-operator": "Webinar Dec 14 AI Operator Registered",
  "best-known-brand": "Webinar Dec 14 Best Known Brand Registered",
} as const;

type WebinarId = keyof typeof TAGS;

function notConnected() {
  return NextResponse.json(
    { error: "not_connected", message: "Registration is not connected yet" },
    { status: 503 }
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  if (String(body.company || "").trim()) {
    return NextResponse.json({ ok: true });
  }

  const first = String(body.first || "").trim();
  const last = String(body.last || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const webinar = String(body.webinar || "").trim() as WebinarId;

  if (!first || !last || !email || !email.includes("@") || !(webinar in TAGS)) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const key = process.env.SURESEND_API_KEY;
  if (!key) return notConnected();

  const base = (process.env.SURESEND_API_BASE || "https://api.suresend.ai/api/partner").replace(/\/$/, "");
  const tag = TAGS[webinar];
  const headers = {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };

  const createBody: Record<string, unknown> = {
    firstName: first,
    lastName: last,
    emails: [{ value: email, isPrimary: true }],
    tags: [tag],
  };
  if (phone) {
    createBody.phones = [{ value: phone, type: "mobile", isPrimary: true }];
  }

  const created = await fetch(`${base}/people`, {
    method: "POST",
    headers,
    body: JSON.stringify(createBody),
  });
  const createdJson = (await created.json().catch(() => ({}))) as { id?: string };
  if (!created.ok || !createdJson.id) {
    return NextResponse.json({ error: "Registration did not save" }, { status: 502 });
  }

  const updated = await fetch(`${base}/people/${createdJson.id}?mergeTags=true`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ tags: [tag], mergeTags: true }),
  });
  if (!updated.ok) {
    return NextResponse.json({ error: "Registration did not save" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
