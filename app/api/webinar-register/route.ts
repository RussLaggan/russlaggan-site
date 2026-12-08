import { NextResponse } from "next/server";
import { SEAT_CAP } from "@/components/webinar/types";

const TAGS = {
  "ai-operator": "Webinar Dec 14 AI Operator Registered",
  "best-known-brand": "Webinar Dec 14 Best Known Brand Registered",
} as const;

type WebinarId = keyof typeof TAGS;

type PeopleList = {
  meta?: { total_count?: unknown; total?: unknown };
  _metadata?: { total?: unknown; total_count?: unknown };
  total_count?: unknown;
  total?: unknown;
  people?: unknown;
};

function notConnected() {
  return NextResponse.json(
    { error: "not_connected", message: "Registration is not connected yet" },
    { status: 503 }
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

  const counted = await fetch(`${base}/people?tag=${encodeURIComponent(tag)}&limit=1`, {
    headers,
    cache: "no-store",
  });
  const countedJson = (await counted.json().catch(() => null)) as PeopleList | null;
  const taken = counted.ok ? readCount(countedJson) : null;
  if (taken === null) {
    return NextResponse.json({ error: "Registration did not save" }, { status: 502 });
  }

  if (taken >= SEAT_CAP) {
    const lookup = await fetch(`${base}/people?email=${encodeURIComponent(email)}&limit=25`, {
      headers,
      cache: "no-store",
    });
    const lookupJson = (await lookup.json().catch(() => null)) as PeopleList | null;
    const people = Array.isArray(lookupJson?.people) ? lookupJson.people : [];
    const already = people.some((item) => {
      if (!item || typeof item !== "object") return false;
      const person = item as Record<string, unknown>;
      return personEmails(person).includes(email.toLowerCase()) && personHasTag(person, tag);
    });
    if (!already) {
      return NextResponse.json({ error: "full" }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  }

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
