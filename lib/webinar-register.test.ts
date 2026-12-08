import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { sendWebinarConfirmation } from "./webinar-confirmation.ts";
import {
  WEBINAR_CONSENT_TEXT,
  WEBINAR_PAYLOAD_KEYS,
  buildWebinarPayload,
  clientIp,
  createRateLimiter,
  seatDecision,
  validateWebinarRegistration,
  type WebinarPayload,
} from "./webinar-register.ts";
import { forwardWebinarRegistration } from "./webinar-webhook.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const CONSENT =
  "By registering, you agree to receive emails and text messages about this webinar from Russ Laggan. Message and data rates may apply. Reply STOP to opt out.";

function registration(overrides: Record<string, unknown> = {}) {
  return {
    webinar: "ai-operator",
    first: "Ada",
    last: "Lovelace",
    email: "Ada@Example.com",
    phone: "(248) 555-0199",
    company: "",
    pageUrl: "https://www.russlaggan.com/webinar-ai-operator?utm_source=newsletter",
    referrer: "https://www.google.com/search?q=russ",
    utm_source: "newsletter",
    utm_medium: "email",
    utm_campaign: "dec14",
    utm_content: "hero",
    utm_term: "ai",
    ...overrides,
  };
}

function cleaned(overrides: Record<string, unknown> = {}) {
  const result = validateWebinarRegistration(registration(overrides));
  assert.equal(result.ok, true);
  if (!result.ok || result.honeypot) throw new Error("expected a clean registration");
  return result.value;
}

test("consent copy lives in one constant and the existing form uses it", () => {
  assert.equal(WEBINAR_CONSENT_TEXT, CONSENT);
  const lib = read("./webinar-register.ts");
  assert.equal(lib.split(CONSENT).length - 1, 1);
  const form = read("../components/webinar/register-form.tsx");
  assert.equal(form.includes("WEBINAR_CONSENT_TEXT"), true);
  assert.equal(form.includes(CONSENT), false);
  assert.equal(form.includes("(optional)"), false);
  assert.equal(form.includes('name="phone"'), true);
  assert.equal(form.includes("zoomLinkFor"), false);
  assert.equal(form.includes("zoom.us"), false);
  assert.equal(form.includes("Join on Zoom"), false);
  assert.equal(form.includes("Check your email for your confirmation and the link to join."), true);
});

test("each page owns its CRM tag and the route keeps SureSend", () => {
  const ai = read("../app/webinar-ai-operator/data.ts");
  const brand = read("../app/webinar-best-known-brand/data.ts");
  assert.equal(ai.includes('export const WEBINAR_TAG = "Webinar Dec 14 AI Operator Registered"'), true);
  assert.equal(brand.includes('export const WEBINAR_TAG = "Webinar Dec 14 Best Known Brand Registered"'), true);
  assert.equal(ai.split("Webinar Dec 14 AI Operator Registered").length - 1, 1);
  assert.equal(brand.split("Webinar Dec 14 Best Known Brand Registered").length - 1, 1);

  const route = read("../app/api/webinar-register/route.ts");
  assert.equal(route.includes("SURESEND_API_KEY"), true);
  assert.equal(route.includes("https://api.suresend.ai/api/partner"), true);
  assert.equal(route.includes("WEBINAR_WEBHOOK_URL"), true);
  assert.equal(route.includes("WEBINAR_WEBHOOK_SECRET"), true);
  assert.equal(route.includes("SEAT_CAP"), true);
  assert.equal(route.includes("sendWebinarConfirmation"), true);
  assert.equal(route.includes("Registration is not connected yet"), true);
  assert.equal(route.includes("Webinar Dec 14 AI Operator Registered"), false);
  assert.equal(route.includes("Webinar Dec 14 Best Known Brand Registered"), false);

  const stub = read("./webinar-confirmation.ts");
  assert.equal(stub.includes("resend"), false);
  assert.equal(read("../package.json").includes('"resend"'), false);
});

test("validation requires both webinars, a real email, and a plausible phone", () => {
  const ai = cleaned();
  assert.equal(ai.webinar, "ai-operator");
  assert.equal(ai.firstName, "Ada");
  assert.equal(ai.email, "Ada@Example.com");
  assert.equal(ai.phone, "(248) 555-0199");

  const brand = cleaned({ webinar: "best-known-brand", first: "  Mary-Jane  ", last: "O'Brien" });
  assert.equal(brand.webinar, "best-known-brand");
  assert.equal(brand.firstName, "Mary-Jane");
  assert.equal(brand.lastName, "O'Brien");

  assert.equal(validateWebinarRegistration(registration({ first: " " })).ok, false);
  assert.equal(validateWebinarRegistration(registration({ email: "not-an-email" })).ok, false);
  assert.equal(validateWebinarRegistration(registration({ phone: "" })).ok, false);
  for (const phone of ["555-0199", "123", "2485550199 ext 4", "1111111111111111"]) {
    const result = validateWebinarRegistration(registration({ phone }));
    assert.equal(result.ok, false, phone);
    if (!result.ok) assert.equal(result.field, "phone");
  }
  for (const phone of ["2485550199", "+1 248 555 0199", "+44 20 7946 0958"]) {
    assert.equal(validateWebinarRegistration(registration({ phone })).ok, true, phone);
  }
});

test("a honeypot hit is rejected before field errors", () => {
  const company = validateWebinarRegistration(registration({ company: "acme", email: "nope" }));
  assert.deepEqual(company, { ok: true, honeypot: true });
  const blank = validateWebinarRegistration(registration({ company: "   " }));
  assert.equal(blank.ok, true);
  if (blank.ok) assert.equal(blank.honeypot, false);
});

test("payload building adds the page tag and drops unsafe tracking values", () => {
  const value = cleaned({
    pageUrl: "javascript:alert(1)",
    referrer: "https://user:pass@evil.example/path",
    utm_source: " news\nletter ",
    utm_term: "x".repeat(250),
  });
  const payload = buildWebinarPayload(value, "Webinar Dec 14 AI Operator Registered", new Date("2026-12-01T15:04:05.000Z"));
  assert.equal(payload.submittedAt, "2026-12-01T15:04:05.000Z");
  assert.equal(payload.webinar, "ai-operator");
  assert.equal(payload.tag, "Webinar Dec 14 AI Operator Registered");
  assert.equal(payload.name, "Ada Lovelace");
  assert.equal(payload.consentText, CONSENT);
  assert.equal(payload.pageUrl, "");
  assert.equal(payload.referrer, "");
  assert.equal(payload.utm_source, "newsletter");
  assert.equal(payload.utm_term.length, 200);
  assert.deepEqual(Object.keys(payload), [...WEBINAR_PAYLOAD_KEYS]);
  assert.equal(JSON.stringify(payload).includes("zoom.us"), false);
  assert.equal("company" in payload, false);
  assert.equal("key" in payload, false);
});

test("the seat cap is a SureSend count: full, already registered, open, or unknown", () => {
  assert.equal(seatDecision(99, 100, false), "open");
  assert.equal(seatDecision(100, 100, false), "full");
  assert.equal(seatDecision(100, 100, true), "already");
  assert.equal(seatDecision(null, 100, false), "unknown");
});

test("forwarding posts to every webhook and succeeds when one accepts", async () => {
  const payload = buildWebinarPayload(cleaned(), "Webinar Dec 14 AI Operator Registered", new Date("2026-12-08T18:00:00.000Z"));
  const seen: { url: string; headers: Record<string, string>; body: WebinarPayload & { key?: string } }[] = [];
  const logs: unknown[] = [];
  const result = await forwardWebinarRegistration(payload, {
    webhookUrl: " http://127.0.0.1:9/sheet , http://127.0.0.1:9/crm ",
    secret: "test-secret",
    log: (entry) => logs.push(entry),
    fetchImpl: async (url, init) => {
      seen.push({
        url: String(url),
        headers: init?.headers as Record<string, string>,
        body: JSON.parse(String(init?.body)),
      });
      const failing = String(url).includes("/sheet");
      return new Response(failing ? JSON.stringify({ ok: false }) : JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  assert.equal(result.ok, true);
  assert.equal(result.accepted, 1);
  assert.equal(result.failed, 1);
  assert.equal(seen[0].headers["X-Webhook-Secret"], "test-secret");
  assert.equal(new URL(seen[0].url).searchParams.get("key"), "test-secret");
  assert.equal(seen[0].body.key, "test-secret");
  assert.equal(seen[0].body.tag, "Webinar Dec 14 AI Operator Registered");
  assert.equal(seen[1].body.email, "Ada@Example.com");
  assert.equal(JSON.stringify(logs).includes("Ada@Example.com"), false);
  assert.equal(JSON.stringify(logs).includes("248"), false);
  assert.equal(JSON.stringify(logs).includes("test-secret"), false);
});

test("forwarding fails when every destination fails or none is configured", async () => {
  const payload = buildWebinarPayload(
    cleaned({ webinar: "best-known-brand" }),
    "Webinar Dec 14 Best Known Brand Registered",
    new Date("2026-12-08T19:00:00.000Z"),
  );
  const missing = await forwardWebinarRegistration(payload, { webhookUrl: "  ", secret: "", fetchImpl: async () => new Response("no") });
  assert.deepEqual(missing, { ok: false, accepted: 0, failed: 0 });

  const logs: { host: string; status: number | "error" }[] = [];
  const rejected = await forwardWebinarRegistration(payload, {
    webhookUrl: "http://127.0.0.1:9/one,not a url,http://127.0.0.1:9/two",
    secret: undefined,
    log: (entry) => logs.push(entry),
    fetchImpl: async (url) => {
      if (String(url).includes("/two")) throw new Error("down");
      return new Response("nope", { status: 500 });
    },
  });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.failed, 3);
  assert.equal(logs.filter((entry) => entry.status === 500).length, 1);
  assert.equal(logs.filter((entry) => entry.host === "invalid-url").length, 1);
});

test("rate limit is per IP", () => {
  const limiter = createRateLimiter(2, 1000);
  assert.equal(limiter.limit("203.0.113.5", 0), false);
  assert.equal(limiter.limit("203.0.113.5", 10), false);
  assert.equal(limiter.limit("203.0.113.5", 20), true);
  assert.equal(limiter.limit("203.0.113.6", 20), false);
  assert.equal(limiter.limit("203.0.113.5", 1000), false);

  const request = new Request("https://www.russlaggan.com/api/webinar-register", {
    headers: { "x-forwarded-for": "198.51.100.20, 10.0.0.1" },
  });
  assert.equal(clientIp(request), "198.51.100.20");
});

test("the confirmation hook does not send mail", async () => {
  await sendWebinarConfirmation({
    webinar: "ai-operator",
    tag: "Webinar Dec 14 AI Operator Registered",
    email: "ada@example.com",
    firstName: "Ada",
  });
});
