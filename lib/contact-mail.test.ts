import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { deliverContact, renderContactEmail, validateContact, type ContactMailer, type ContactValue } from "./contact-mail.ts";

const value: ContactValue = {
  first: "Ada",
  last: "Lovelace",
  email: "ada@example.com",
  phone: "2485550199",
  interest: "Coaching",
  message: "Hello there",
  page: "/coaching",
};

test("contact validation keeps the honeypot and requires name plus email", () => {
  assert.deepEqual(validateContact({ company: "acme", email: "nope" }), { ok: true, honeypot: true });
  assert.equal(validateContact(null).ok, false);
  assert.equal(validateContact({ first: "Ada", last: "Lovelace", email: "not-an-email" }).ok, false);
  const parsed = validateContact({ first: " Ada ", last: "Lovelace", email: "ada@example.com", phone: "248\n555" });
  assert.equal(parsed.ok, true);
  if (!parsed.ok || parsed.honeypot) throw new Error("expected a contact");
  assert.equal(parsed.value.first, "Ada");
  assert.equal(parsed.value.phone, "248 555");
  assert.equal(parsed.value.interest, "Inquiry");
});

test("contact mail goes to Russ with the sender as reply-to", async () => {
  const previousTo = process.env.CONTACT_TO_EMAIL;
  delete process.env.CONTACT_TO_EMAIL;
  const rendered = renderContactEmail(value);
  assert.equal(rendered.subject, "New contact form message from Ada Lovelace");
  assert.equal(rendered.text.includes("ada@example.com"), true);
  assert.equal(rendered.text.includes("\u2014"), false);

  const calls: { to: string | string[]; replyTo?: string; subject: string }[] = [];
  const mailer: ContactMailer = async (message) => {
    calls.push(message);
    return { ok: true, id: "email_contact" };
  };
  const hooks: { body: ContactValue }[] = [];
  const sent = await deliverContact(value, {
    mailer,
    webhookUrl: "http://127.0.0.1:9/contact",
    fetchImpl: async (_url, init) => {
      hooks.push({ body: JSON.parse(String(init?.body)) });
      return new Response(JSON.stringify({ ok: false }), { status: 200, headers: { "content-type": "application/json" } });
    },
  });
  assert.deepEqual(sent, { ok: true, id: "email_contact" });
  assert.equal(calls[0].to, "russ@russlaggan.com");
  assert.equal(calls[0].replyTo, "ada@example.com");
  assert.equal(calls[0].subject, rendered.subject);
  assert.equal(hooks[0].body.email, "ada@example.com");
  assert.equal("company" in hooks[0].body, false);

  const failed = await deliverContact(value, {
    mailer: async () => ({ ok: false, error: "send failed" }),
    webhookUrl: "",
  });
  assert.equal(failed.ok, false);
  if (!failed.ok) assert.equal(failed.status, 502);

  const missing = await deliverContact(value, {
    mailer: null,
    webhookUrl: "http://127.0.0.1:9/contact",
    fetchImpl: async () => new Response("ok", { status: 200 }),
  });
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.status, 503);

  if (previousTo === undefined) delete process.env.CONTACT_TO_EMAIL;
  else process.env.CONTACT_TO_EMAIL = previousTo;

  const route = readFileSync(new URL("../app/api/contact/route.ts", import.meta.url), "utf8");
  assert.equal(route.includes("CONTACT_WEBHOOK_URL"), true);
  assert.equal(route.includes("resendMailerFromEnv"), true);
  assert.equal(route.includes("Mailbox is not connected"), false);
});
