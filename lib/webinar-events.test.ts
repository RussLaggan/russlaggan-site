import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_EMAIL_FROM,
  RESEND_SCHEDULE_MAX_MS,
  WEBINAR_EVENTS,
  buildIcs,
  clockLabel,
  emailFrom,
  eventForQuery,
  eventForRegistration,
  googleCalendarUrl,
  headerSecretMatches,
  planRegistrationEmails,
  renderWebinarEmail,
  scheduleDecision,
  sendWebinarConfirmation,
  subjectWhen,
  type Mailer,
  type MailMessage,
} from "./webinar-events.ts";

const ORIGIN = "https://www.russlaggan.com";
const NOW = new Date("2026-12-09T16:00:00.000Z");

function unfold(ics: string) {
  return ics.replace(/\r\n[ \t]/g, "");
}

function rendered(id: "ai-done" | "best-known-brand", kind: "confirmation" | "day-before" | "hour-before", firstName = "Ada") {
  return renderWebinarEmail({ event: WEBINAR_EVENTS[id], kind, firstName, origin: ORIGIN });
}

test("event config is the December 14 America/New_York schedule", () => {
  const ai = WEBINAR_EVENTS["ai-done"];
  const brand = WEBINAR_EVENTS["best-known-brand"];
  assert.equal(ai.start, "2026-12-14T13:00:00-05:00");
  assert.equal(brand.start, "2026-12-14T14:00:00-05:00");
  assert.equal(ai.durationMinutes, 45);
  assert.equal(brand.durationMinutes, 45);
  assert.equal(ai.zoom.joinUrl, "https://zoom.us/j/89435874832");
  assert.equal(ai.zoom.meetingId, "894 3587 4832");
  assert.equal(ai.zoom.passcode, "162949");
  assert.equal(brand.zoom.joinUrl, "https://zoom.us/j/81860440387");
  assert.equal(brand.zoom.meetingId, "818 6044 0387");
  assert.equal(brand.zoom.passcode, "110392");
  assert.equal(ai.zoom.joinUrl.includes("pwd="), false);
  assert.equal(eventForRegistration("ai-operator").id, "ai-done");
  assert.equal(eventForQuery("ai-operator")?.id, "ai-done");
  assert.equal(eventForQuery("ai-done")?.id, "ai-done");
  assert.equal(eventForQuery("nope"), null);
  assert.equal(subjectWhen(ai), "Mon Dec 14 at 1 PM ET");
  assert.equal(subjectWhen(brand), "Mon Dec 14 at 2 PM ET");
  assert.equal(clockLabel(ai), "1:00 PM ET");
  assert.equal(clockLabel(brand), "2:00 PM ET");
  assert.equal(RESEND_SCHEDULE_MAX_MS, 30 * 24 * 60 * 60 * 1000);
});

test("confirmation and reminder copy names the Zoom link, id, and passcode", () => {
  const cases = [
    ["ai-done", "confirmation", "You're in: AI Done, Mon Dec 14 at 1 PM ET", "You're in. Here is how to join."],
    ["ai-done", "day-before", "Tomorrow: AI Done, Mon Dec 14 at 1 PM ET", "This is tomorrow. Same Zoom link and passcode."],
    ["ai-done", "hour-before", "In one hour: AI Done, Mon Dec 14 at 1 PM ET", "We start in one hour. Same Zoom link and passcode."],
    [
      "best-known-brand",
      "confirmation",
      "You're in: Best Known Brand, Mon Dec 14 at 2 PM ET",
      "You're in. Here is how to join.",
    ],
    [
      "best-known-brand",
      "day-before",
      "Tomorrow: Best Known Brand, Mon Dec 14 at 2 PM ET",
      "This is tomorrow. Same Zoom link and passcode.",
    ],
    [
      "best-known-brand",
      "hour-before",
      "In one hour: Best Known Brand, Mon Dec 14 at 2 PM ET",
      "We start in one hour. Same Zoom link and passcode.",
    ],
  ] as const;

  for (const [id, kind, subject, opening] of cases) {
    const email = rendered(id, kind);
    const event = WEBINAR_EVENTS[id];
    assert.equal(email.subject, subject);
    assert.equal(email.text.startsWith("Hi Ada,\n\n" + opening), true, subject);
    const zoomAt = email.text.indexOf(event.zoom.joinUrl);
    const idAt = email.text.indexOf(`Meeting ID: ${event.zoom.meetingId}`);
    const passAt = email.text.indexOf(`Passcode: ${event.zoom.passcode}`);
    assert.ok(zoomAt >= 0 && zoomAt < idAt && idAt < passAt, subject);
    assert.equal(email.text.includes(event.expectLine), true);
    assert.equal(email.text.endsWith("Russ"), true);
    assert.equal(email.text.includes("\u2014"), false);
    assert.equal(email.html.includes("\u2014"), false);
    assert.equal(/\beXp\b/i.test(email.text), false);
    assert.equal(/\beXp\b/i.test(email.html), false);
    assert.equal(email.html.includes("#EF5D17"), true);
    assert.equal(email.html.includes("#365F91"), true);
    assert.equal(email.html.includes("#F2B705"), true);
    assert.equal(email.html.includes(`>${event.zoom.passcode}<`), true);
    assert.equal(email.text.includes(`/api/webinar-ics?event=${id}`), true);
    assert.equal(email.text.includes("Add to Google Calendar"), true);
  }
});

test("calendar files use the Zoom link as the location", () => {
  for (const id of ["ai-done", "best-known-brand"] as const) {
    const event = WEBINAR_EVENTS[id];
    const ics = unfold(buildIcs(event));
    assert.equal(ics.includes(`LOCATION:${event.zoom.joinUrl}`), true);
    assert.equal(ics.includes(`Passcode: ${event.zoom.passcode}`), true);
    assert.equal(ics.includes(`Meeting ID: ${event.zoom.meetingId}`), true);
    assert.equal(ics.includes("BEGIN:VCALENDAR"), true);
    const google = googleCalendarUrl(event);
    const url = new URL(google);
    assert.equal(url.searchParams.get("location"), event.zoom.joinUrl);
    assert.equal(url.searchParams.get("text"), event.title);
    assert.equal((url.searchParams.get("details") || "").includes(event.zoom.passcode), true);
  }
  const ai = unfold(buildIcs(WEBINAR_EVENTS["ai-done"]));
  assert.equal(ai.includes("DTSTART:20261214T180000Z"), true);
  assert.equal(ai.includes("DTEND:20261214T184500Z"), true);
  const brand = unfold(buildIcs(WEBINAR_EVENTS["best-known-brand"]));
  assert.equal(brand.includes("DTSTART:20261214T190000Z"), true);
  assert.equal(brand.includes("DTEND:20261214T194500Z"), true);
});

test("reminders schedule inside 30 days and skip when the slot has passed", () => {
  const ai = planRegistrationEmails({
    event: WEBINAR_EVENTS["ai-done"],
    firstName: "Ada",
    origin: ORIGIN,
    now: NOW,
  });
  assert.equal(ai[0].kind, "confirmation");
  assert.equal(ai[0].scheduledAt, undefined);
  assert.equal(ai[0].skip, undefined);
  assert.equal(ai[1].scheduledAt, "2026-12-13T18:00:00.000Z");
  assert.equal(ai[2].scheduledAt, "2026-12-14T17:00:00.000Z");

  const brand = planRegistrationEmails({
    event: WEBINAR_EVENTS["best-known-brand"],
    firstName: "Ada",
    origin: ORIGIN,
    now: NOW,
  });
  assert.equal(brand[1].scheduledAt, "2026-12-13T19:00:00.000Z");
  assert.equal(brand[2].scheduledAt, "2026-12-14T18:00:00.000Z");

  const late = planRegistrationEmails({
    event: WEBINAR_EVENTS["ai-done"],
    firstName: "Ada",
    origin: ORIGIN,
    now: new Date("2026-12-14T17:30:00.000Z"),
  });
  assert.equal(late[1].skip, "past");
  assert.equal(late[2].skip, "past");

  const early = planRegistrationEmails({
    event: WEBINAR_EVENTS["ai-done"],
    firstName: "Ada",
    origin: ORIGIN,
    now: new Date("2026-10-01T15:00:00.000Z"),
  });
  assert.equal(early[1].skip, "beyond-window");
  assert.equal(early[2].skip, "beyond-window");

  assert.equal(scheduleDecision(new Date("2026-12-14T17:00:00.000Z"), new Date("2026-12-14T16:59:40.000Z")), "send-now");
});

test("registration mail is skipped without a key and still returns when a send fails", async () => {
  const previous = process.env.RESEND_API_KEY;
  const previousReply = process.env.EMAIL_REPLY_TO;
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_REPLY_TO;
  const warnings: unknown[][] = [];
  const original = console.warn;
  console.warn = (...args: unknown[]) => {
    warnings.push(args);
  };
  try {
    const skipped = await sendWebinarConfirmation({
      webinar: "ai-operator",
      email: "ada@example.com",
      firstName: "Ada",
      now: NOW,
    });
    assert.equal(skipped.sent.length, 0);
    assert.equal(skipped.skipped.every((item) => item.reason === "missing-api-key"), true);
    assert.equal(JSON.stringify(warnings).includes("ada@example.com"), false);
    assert.equal(JSON.stringify(warnings).includes("re_"), false);

    const calls: MailMessage[] = [];
    const mailer: Mailer = async (message) => {
      calls.push(message);
      if (message.scheduledAt) return { ok: false, error: "Invalid from address" };
      return { ok: true, id: "email_1" };
    };
    const sent = await sendWebinarConfirmation({
      webinar: "best-known-brand",
      email: "ada@example.com",
      firstName: "Ada",
      origin: ORIGIN,
      now: NOW,
      mailer,
    });
    assert.equal(sent.sent.length, 1);
    assert.equal(sent.sent[0].kind, "confirmation");
    assert.equal(sent.skipped.length, 2);
    assert.equal(calls[0].replyTo, "russ@russlaggan.com");
    assert.equal(calls[0].attachments?.[0].filename, "best-known-brand.ics");
    assert.equal(calls[0].attachments?.[0].content.toString("utf8").includes("BEGIN:VCALENDAR"), true);
    assert.equal(calls[1].scheduledAt, "2026-12-13T19:00:00.000Z");
    assert.equal(JSON.stringify(warnings).includes("ada@example.com"), false);
  } finally {
    console.warn = original;
    if (previous === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previous;
    if (previousReply === undefined) delete process.env.EMAIL_REPLY_TO;
    else process.env.EMAIL_REPLY_TO = previousReply;
  }
});

test("sender defaults stay on the send subdomain", () => {
  const previous = process.env.EMAIL_FROM;
  delete process.env.EMAIL_FROM;
  try {
    assert.equal(emailFrom(), DEFAULT_EMAIL_FROM);
    assert.equal(DEFAULT_EMAIL_FROM, "Russ Laggan <russ@send.russlaggan.com>");
  } finally {
    if (previous === undefined) delete process.env.EMAIL_FROM;
    else process.env.EMAIL_FROM = previous;
  }
  assert.equal(headerSecretMatches(null, "secret"), false);
  assert.equal(headerSecretMatches("secret", undefined), false);
  assert.equal(headerSecretMatches("secret", "secret"), true);
  assert.equal(headerSecretMatches("nope", "secret"), false);
});
