import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  GHL_CUSTOM_FIELDS,
  GHL_DEFAULT_LOCATION_ID,
  buildGhlUpsertBody,
  ghlConfig,
  syncWebinarRegistrationToGhl,
  toE164,
  type GhlRegistration,
} from "./ghl.ts";

const registration: GhlRegistration = {
  webinar: "ai-operator",
  tag: "Webinar Dec 14 AI Operator Registered",
  firstName: "Ada",
  lastName: "Lovelace",
  email: "ada@example.com",
  phone: "(248) 555-0199",
  consentText: "consent line",
  pageUrl: "https://www.russlaggan.com/webinar-ai-operator",
  submittedAt: "2026-12-11T18:00:00.000Z",
};

type Call = { url: string; method: string; headers: Record<string, string>; body: unknown };

function fakeFetch(responses: Array<Response | Error>) {
  const calls: Call[] = [];
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({
      url,
      method: String(init.method),
      headers: init.headers as Record<string, string>,
      body: init.body ? JSON.parse(String(init.body)) : null,
    });
    const next = responses.shift();
    if (!next) throw new Error("unexpected call");
    if (next instanceof Error) throw next;
    return next;
  }) as unknown as typeof fetch;
  return { calls, fetchImpl };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

test("config is off without a token and defaults the location", () => {
  assert.equal(ghlConfig({}), null);
  assert.equal(ghlConfig({ GHL_PRIVATE_INTEGRATION_TOKEN: "   " }), null);
  const config = ghlConfig({ GHL_PRIVATE_INTEGRATION_TOKEN: " pit-x " });
  assert.equal(config?.token, "pit-x");
  assert.equal(config?.locationId, GHL_DEFAULT_LOCATION_ID);
  assert.equal(config?.locationId, "sJdwN77dRMcVh5xQgFP0");
  assert.equal(config?.version, "2021-07-28");
  assert.equal(ghlConfig({ GHL_PRIVATE_INTEGRATION_TOKEN: "t", GHL_LOCATION_ID: "other" })?.locationId, "other");
});

test("phones become E.164", () => {
  assert.equal(toE164("(248) 555-0199"), "+12485550199");
  assert.equal(toE164("1-248-555-0199"), "+12485550199");
  assert.equal(toE164("+44 20 7946 0958"), "+442079460958");
  assert.equal(toE164(""), "");
});

test("upsert body carries name, source, phone and the three custom field ids, and no tags", () => {
  const body = buildGhlUpsertBody(registration, "loc1");
  assert.equal(body.locationId, "loc1");
  assert.equal(body.source, "russlaggan.com webinar");
  assert.equal(body.phone, "+12485550199");
  assert.equal("tags" in body, false);
  assert.deepEqual(body.customFields, [
    { id: GHL_CUSTOM_FIELDS.consentText.id, fieldValue: "consent line" },
    { id: GHL_CUSTOM_FIELDS.registrationPage.id, fieldValue: registration.pageUrl },
    { id: GHL_CUSTOM_FIELDS.registeredAt.id, fieldValue: registration.submittedAt },
  ]);
});

test("no token means no network call", async () => {
  const { calls, fetchImpl } = fakeFetch([]);
  const result = await syncWebinarRegistrationToGhl(registration, { env: {}, fetchImpl });
  assert.deepEqual(result, { ok: false, skipped: true });
  assert.equal(calls.length, 0);
});

test("upserts then adds the tag with the right headers", async () => {
  const { calls, fetchImpl } = fakeFetch([
    json({ new: false, contact: { id: "c123" } }, 201),
    json({ tags: ["x"], tagsAdded: ["x"] }),
  ]);
  const result = await syncWebinarRegistrationToGhl(registration, {
    env: { GHL_PRIVATE_INTEGRATION_TOKEN: "pit-secret" },
    fetchImpl,
  });
  assert.deepEqual(result, { ok: true, contactId: "c123", created: false });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, "https://services.leadconnectorhq.com/contacts/upsert");
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].headers.Authorization, "Bearer pit-secret");
  assert.equal(calls[0].headers.Version, "2021-07-28");
  assert.equal(calls[1].url, "https://services.leadconnectorhq.com/contacts/c123/tags");
  assert.deepEqual(calls[1].body, { tags: ["Webinar Dec 14 AI Operator Registered"] });
});

test("registering for the second webinar adds a tag and never replaces the first", async () => {
  const { calls, fetchImpl } = fakeFetch([json({ new: false, contact: { id: "c9" } }, 201), json({})]);
  await syncWebinarRegistrationToGhl(
    { ...registration, webinar: "best-known-brand", tag: "Webinar Dec 14 Best Known Brand Registered" },
    { env: { GHL_PRIVATE_INTEGRATION_TOKEN: "t" }, fetchImpl },
  );
  assert.equal("tags" in (calls[0].body as object), false);
  assert.deepEqual(calls[1].body, { tags: ["Webinar Dec 14 Best Known Brand Registered"] });
});

test("failures are logged and returned, never thrown", async () => {
  const logs: unknown[] = [];
  const log = (entry: unknown) => logs.push(entry);
  const env = { GHL_PRIVATE_INTEGRATION_TOKEN: "t" };

  const bad = fakeFetch([json({ message: "no" }, 401)]);
  assert.deepEqual(await syncWebinarRegistrationToGhl(registration, { env, fetchImpl: bad.fetchImpl, log }), {
    ok: false,
    skipped: false,
    step: "upsert",
    status: 401,
  });

  const boom = fakeFetch([new Error("network")]);
  assert.deepEqual(await syncWebinarRegistrationToGhl(registration, { env, fetchImpl: boom.fetchImpl, log }), {
    ok: false,
    skipped: false,
    step: "upsert",
    status: "error",
  });

  const tagFail = fakeFetch([json({ new: true, contact: { id: "c1" } }, 201), json({}, 500)]);
  assert.deepEqual(await syncWebinarRegistrationToGhl(registration, { env, fetchImpl: tagFail.fetchImpl, log }), {
    ok: false,
    skipped: false,
    step: "tag",
    status: 500,
  });

  const noId = fakeFetch([json({ new: true }, 201)]);
  assert.equal((await syncWebinarRegistrationToGhl(registration, { env, fetchImpl: noId.fetchImpl, log })).ok, false);

  assert.equal(logs.length, 4);
  assert.equal(JSON.stringify(logs).includes("ada@example.com"), false);
});

test("the register route calls GHL beside the other destinations", () => {
  const route = readFileSync(new URL("../app/api/webinar-register/route.ts", import.meta.url), "utf8");
  assert.equal(route.includes("syncWebinarRegistrationToGhl"), true);
  assert.equal(route.includes("const ghlPromise = syncGhl(payload)"), true);
  assert.equal(route.includes("!sureSendOk && !webhookOk && !ghlOk"), true);
});
