import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  DEFAULT_CONTACT_FROM,
  DEFAULT_CONTACT_TO,
  RESEND_EMAILS_URL,
  handleContactSubmission,
  type ContactEnv,
} from "./contact-mail.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const KEY = "re_test_fixture";

function submission(overrides: Record<string, unknown> = {}) {
  return {
    first: "Ada",
    last: "Lovelace",
    email: "Ada@Example.com",
    phone: "(248) 555-0199",
    interest: "Speaking",
    message: "Can you speak in March?\nThanks",
    page: "/speaking",
    company: "",
    ...overrides,
  };
}

type Call = { url: string; method: string; authorization: string | null; body: Record<string, unknown> };

function fakeFetch(response: Response | Error) {
  const calls: Call[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    calls.push({
      url: String(input),
      method: String(init?.method),
      authorization: headers.get("authorization"),
      body: JSON.parse(String(init?.body)) as Record<string, unknown>,
    });
    if (response instanceof Error) throw response;
    return response;
  };
  return { calls, fetchImpl };
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function env(overrides: ContactEnv = {}): ContactEnv {
  return { RESEND_API_KEY: KEY, ...overrides };
}

test("a real submission is sent through Resend with reply-to set to the visitor", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_123" }));
  const result = await handleContactSubmission(submission(), { env: env(), fetchImpl });

  assert.deepEqual(result, { status: 200, body: { ok: true } });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, RESEND_EMAILS_URL);
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].authorization, `Bearer ${KEY}`);
  assert.equal(JSON.stringify(calls[0].body).includes(KEY), false);
  assert.equal(calls[0].body.from, DEFAULT_CONTACT_FROM);
  assert.deepEqual(calls[0].body.to, DEFAULT_CONTACT_TO);
  assert.equal(calls[0].body.reply_to, "Ada@Example.com");
  assert.equal(calls[0].body.subject, "Russ Laggan site: Speaking from Ada Lovelace");
  const text = String(calls[0].body.text);
  assert.equal(text.includes("Name: Ada Lovelace"), true);
  assert.equal(text.includes("Email: Ada@Example.com"), true);
  assert.equal(text.includes("Phone: (248) 555-0199"), true);
  assert.equal(text.includes("Interest: Speaking"), true);
  assert.equal(text.includes("Page: /speaking"), true);
  assert.equal(text.includes("Can you speak in March?\nThanks"), true);
  assert.equal(String(calls[0].body.html).includes("<script>"), false);
});

test("the company honeypot and an empty body send nothing and still look successful", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "should-not-send" }));
  const honeypot = await handleContactSubmission(submission({ company: "acme", email: "nope" }), {
    env: env(),
    fetchImpl,
  });
  const empty = await handleContactSubmission(null, { env: env(), fetchImpl });
  const blankCompany = await handleContactSubmission(submission({ company: "   " }), { env: env(), fetchImpl });

  assert.deepEqual(honeypot, { status: 200, body: { ok: true } });
  assert.deepEqual(empty, { status: 200, body: { ok: true } });
  assert.equal(blankCompany.status, 200);
  assert.equal(calls.length, 1);
});

test("missing or unsafe fields are rejected before any send", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "should-not-send" }));
  for (const body of [
    submission({ first: " " }),
    submission({ last: "" }),
    submission({ email: "not-an-email" }),
    submission({ email: "Ada@Example.com\nBcc: spam@example.com" }),
    submission({ email: "a@" }),
    [],
  ]) {
    const result = await handleContactSubmission(body, { env: env(), fetchImpl });
    assert.deepEqual(result, { status: 400, body: { error: "Missing fields" } });
  }
  assert.equal(calls.length, 0);
});

test("a blank topic still sends as an inquiry", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_123" }));
  const result = await handleContactSubmission(submission({ interest: "  " }), { env: env(), fetchImpl });
  assert.equal(result.status, 200);
  assert.equal(calls[0].body.subject, "Russ Laggan site: Inquiry from Ada Lovelace");
});

test("a missing Resend key is a mailbox failure and does not pretend the mail sent", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "should-not-send" }));
  const missing = await handleContactSubmission(submission(), { env: { RESEND_API_KEY: "  " }, fetchImpl });
  assert.deepEqual(missing, { status: 503, body: { error: "Mailbox is not connected" } });
  assert.equal(calls.length, 0);
});

test("a broken sender address is a mailbox failure", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "should-not-send" }));
  const result = await handleContactSubmission(submission(), {
    env: env({ EMAIL_FROM: "Russ\nBcc: spam@example.com" }),
    fetchImpl,
  });
  assert.deepEqual(result, { status: 503, body: { error: "Mailbox is not connected" } });
  assert.equal(calls.length, 0);
});

test("optional from and inbox overrides are used when they are safe", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_123" }));
  const result = await handleContactSubmission(submission(), {
    env: env({
      EMAIL_FROM: "Site <hello@send.russlaggan.com>",
      CONTACT_TO_EMAIL: "russ@russlaggan.com",
    }),
    fetchImpl,
  });
  assert.equal(result.status, 200);
  assert.equal(calls[0].body.from, "Site <hello@send.russlaggan.com>");
  assert.deepEqual(calls[0].body.to, ["russ@russlaggan.com"]);
});

test("an unusable inbox override falls back to the existing recipients", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_123" }));
  const result = await handleContactSubmission(submission(), {
    env: env({ CONTACT_TO_EMAIL: "not-an-email" }),
    fetchImpl,
  });
  assert.equal(result.status, 200);
  assert.deepEqual(calls[0].body.to, DEFAULT_CONTACT_TO);
});

test("Resend rejecting the message stays a failure for the visitor", async () => {
  const refused = fakeFetch(json({ message: "The domain is not verified. Secret detail." }, 403));
  const refusedResult = await handleContactSubmission(submission(), { env: env(), fetchImpl: refused.fetchImpl });
  assert.deepEqual(refusedResult, { status: 502, body: { error: "Mail did not send" } });
  assert.equal(JSON.stringify(refusedResult).includes("Secret detail"), false);

  const down = fakeFetch(new Error("network"));
  const downResult = await handleContactSubmission(submission(), { env: env(), fetchImpl: down.fetchImpl });
  assert.deepEqual(downResult, { status: 502, body: { error: "Mail did not send" } });

  const empty = fakeFetch(json({}, 200));
  const emptyResult = await handleContactSubmission(submission(), { env: env(), fetchImpl: empty.fetchImpl });
  assert.deepEqual(emptyResult, { status: 502, body: { error: "Mail did not send" } });
});

test("message html is escaped and a huge message is cut off", async () => {
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_123" }));
  const message = `<script>alert("x")</script>${"a".repeat(6000)}`;
  const result = await handleContactSubmission(submission({ message }), { env: env(), fetchImpl });
  assert.equal(result.status, 200);
  const html = String(calls[0].body.html);
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("&lt;script&gt;"), true);
  const text = String(calls[0].body.text);
  const sentMessage = text.split("\n").at(-1) || "";
  assert.equal(sentMessage.length, 5000);
  assert.equal(sentMessage.startsWith('<script>alert("x")</script>'), true);
});

test("the route no longer depends on the Apps Script webhook", () => {
  const route = read("../app/api/contact/route.ts");
  assert.equal(route.includes("CONTACT_WEBHOOK_URL"), false);
  assert.equal(route.includes("handleContactSubmission"), true);
  assert.equal(route.includes("contactEnvFromProcess"), true);
  assert.equal(read("../package.json").includes('"resend"'), false);
});

test("the dialog still shows the existing success and failure lines", () => {
  const form = read("../components/contact.tsx");
  assert.equal(form.includes('setError("That did not send. Try again.")'), true);
  assert.equal(form.includes("Russ has this."), true);
  assert.equal(form.includes("He will reply to you."), true);
  assert.equal(form.includes('if (!res.ok)'), true);
  assert.equal(form.includes('name="company"'), true);
  assert.equal(form.includes('name="first"'), true);
  assert.equal(form.includes('name="email"'), true);
});
