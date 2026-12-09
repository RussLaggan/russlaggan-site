import { createHash, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";

/**
 * December 14 webinar facts for email and calendar files.
 * Change the start time here. Reminders are 24 hours before and 1 hour before.
 * Both pages say the session is about 45 minutes, so duration stays 45.
 * No Zoom URL with a passcode query was in the repo, so join links are the
 * public meeting URLs and the passcode is written next to them.
 */
export const WEBINAR_EVENTS = {
  "ai-done": {
    id: "ai-done",
    registrationId: "ai-operator",
    title: "AI Done: The 10 Problems People Bump Into With AI",
    shortTitle: "AI Done",
    start: "2026-12-14T13:00:00-05:00",
    durationMinutes: 45,
    durationLabel: "About 45 minutes. We start on time.",
    expectLine: "We'll talk through the 10 problems people bump into with AI. We set it up for you. You just use it.",
    zoom: {
      meetingId: "894 3587 4832",
      passcode: "162949",
      joinUrl: "https://zoom.us/j/89435874832",
    },
  },
  "best-known-brand": {
    id: "best-known-brand",
    registrationId: "best-known-brand",
    title: "Best Known Brand: Why Good Agents Don't Get Found in Their Own Market",
    shortTitle: "Best Known Brand",
    start: "2026-12-14T14:00:00-05:00",
    durationMinutes: 45,
    durationLabel: "About 45 minutes. We start on time.",
    expectLine:
      "We'll talk through the 10 problems that keep agents and local businesses from being found in their own market.",
    zoom: {
      meetingId: "818 6044 0387",
      passcode: "110392",
      joinUrl: "https://zoom.us/j/81860440387",
    },
  },
} as const;

export type WebinarEventId = keyof typeof WEBINAR_EVENTS;
export type WebinarEvent = (typeof WEBINAR_EVENTS)[WebinarEventId];
export type WebinarRegistrationId = WebinarEvent["registrationId"];
export type WebinarEmailKind = "confirmation" | "day-before" | "hour-before";

const QUERY_ALIASES: Record<string, WebinarEventId> = {
  "ai-done": "ai-done",
  "ai-operator": "ai-done",
  "best-known-brand": "best-known-brand",
};

const TIME_ZONE = "America/New_York";

/** Resend scheduledAt accepts a time up to 30 days ahead. */
export const RESEND_SCHEDULE_MAX_MS = 30 * 24 * 60 * 60 * 1000;
const MIN_SCHEDULE_LEAD_MS = 60 * 1000;

export const DEFAULT_EMAIL_FROM = "Russ Laggan <russ@send.russlaggan.com>";
export const DEFAULT_EMAIL_REPLY_TO = "russ@russlaggan.com";
export const DEFAULT_CONTACT_TO = "russ@russlaggan.com";
export const DEFAULT_ORIGIN = "https://www.russlaggan.com";

export type MailAttachment = {
  filename: string;
  content: Buffer;
  contentType?: string;
};

export type MailMessage = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  scheduledAt?: string;
  attachments?: MailAttachment[];
  idempotencyKey?: string;
};

export type MailResult = { ok: true; id: string } | { ok: false; error: string };
export type Mailer = (message: MailMessage) => Promise<MailResult>;

export type PlannedWebinarEmail = {
  kind: WebinarEmailKind;
  subject: string;
  text: string;
  html: string;
  ics: string;
  filename: string;
  scheduledAt?: string;
  skip?: "past" | "beyond-window";
};

export type SentWebinarEmail = {
  kind: WebinarEmailKind;
  id: string;
  subject: string;
  scheduledAt?: string;
};

export type SkippedWebinarEmail = {
  kind: WebinarEmailKind;
  reason: "past" | "beyond-window" | "missing-api-key" | "failed";
};

export type SendWebinarResult = {
  sent: SentWebinarEmail[];
  skipped: SkippedWebinarEmail[];
};

function envOr(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value || fallback;
}

export function emailFrom(): string {
  return envOr("EMAIL_FROM", DEFAULT_EMAIL_FROM);
}

export function emailReplyTo(): string {
  return envOr("EMAIL_REPLY_TO", DEFAULT_EMAIL_REPLY_TO);
}

export function contactToEmail(): string {
  return envOr("CONTACT_TO_EMAIL", DEFAULT_CONTACT_TO);
}

export function eventForQuery(value: string | null | undefined): WebinarEvent | null {
  if (!value) return null;
  const id = QUERY_ALIASES[value.trim()];
  if (!id) return null;
  return WEBINAR_EVENTS[id];
}

export function eventForRegistration(id: WebinarRegistrationId): WebinarEvent {
  if (id === "ai-operator") return WEBINAR_EVENTS["ai-done"];
  return WEBINAR_EVENTS["best-known-brand"];
}

export function eventStart(event: WebinarEvent): Date {
  return new Date(event.start);
}

export function eventEnd(event: WebinarEvent): Date {
  return new Date(eventStart(event).getTime() + event.durationMinutes * 60_000);
}

function formatInNewYork(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...options }).format(date);
}

export function whenLabel(event: WebinarEvent): string {
  return formatInNewYork(eventStart(event), {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function clockLabel(event: WebinarEvent): string {
  const clock = formatInNewYork(eventStart(event), { hour: "numeric", minute: "2-digit", hour12: true });
  return `${clock} ET`;
}

export function subjectWhen(event: WebinarEvent): string {
  const date = eventStart(event);
  const weekday = formatInNewYork(date, { weekday: "short" });
  const month = formatInNewYork(date, { month: "short" });
  const day = formatInNewYork(date, { day: "numeric" });
  const hour = formatInNewYork(date, { hour: "numeric", hour12: true });
  return `${weekday} ${month} ${day} at ${hour} ET`;
}

export function icsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function eventDescription(event: WebinarEvent): string {
  return [
    event.title,
    `${whenLabel(event)} at ${clockLabel(event)}. ${event.durationLabel}`,
    "",
    `Zoom: ${event.zoom.joinUrl}`,
    `Meeting ID: ${event.zoom.meetingId}`,
    `Passcode: ${event.zoom.passcode}`,
    "",
    event.expectLine,
  ].join("\n");
}

export function googleCalendarUrl(event: WebinarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${icsUtc(eventStart(event))}/${icsUtc(eventEnd(event))}`,
    details: eventDescription(event),
    location: event.zoom.joinUrl,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function icsUrl(event: WebinarEvent, origin: string): string {
  const base = (origin || DEFAULT_ORIGIN).replace(/\/$/, "");
  return `${base}/api/webinar-ics?event=${encodeURIComponent(event.id)}`;
}

export function icsFilename(event: WebinarEvent): string {
  return `${event.id}.ics`;
}

function icsEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function foldIcsLine(line: string): string {
  if (line.length <= 75) return line;
  const parts = [line.slice(0, 75)];
  let index = 75;
  while (index < line.length) {
    parts.push(` ${line.slice(index, index + 74)}`);
    index += 74;
  }
  return parts.join("\r\n");
}

function dateKey(event: WebinarEvent): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(eventStart(event));
}

export function buildIcs(event: WebinarEvent): string {
  const start = eventStart(event);
  const end = eventEnd(event);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Russ Laggan//Webinar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}-${dateKey(event)}@russlaggan.com`,
    `DTSTAMP:${icsUtc(start)}`,
    `DTSTART:${icsUtc(start)}`,
    `DTEND:${icsUtc(end)}`,
    `SUMMARY:${icsEscape(event.title)}`,
    `DESCRIPTION:${icsEscape(eventDescription(event))}`,
    `LOCATION:${icsEscape(event.zoom.joinUrl)}`,
    `URL:${event.zoom.joinUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function displayName(firstName: string): string {
  const cleaned = firstName.trim().replace(/\s+/g, " ");
  return cleaned || "there";
}

function subjectFor(event: WebinarEvent, kind: WebinarEmailKind): string {
  const when = subjectWhen(event);
  if (kind === "confirmation") return `You're in: ${event.shortTitle}, ${when}`;
  if (kind === "day-before") return `Tomorrow: ${event.shortTitle}, ${when}`;
  return `In one hour: ${event.shortTitle}, ${when}`;
}

function opener(kind: WebinarEmailKind): string {
  if (kind === "confirmation") return "You're in. Here is how to join.";
  if (kind === "day-before") return "This is tomorrow. Same Zoom link and passcode.";
  return "We start in one hour. Same Zoom link and passcode.";
}

export function renderWebinarEmail(input: {
  event: WebinarEvent;
  kind: WebinarEmailKind;
  firstName: string;
  origin: string;
}): { subject: string; text: string; html: string } {
  const { event, kind } = input;
  const name = displayName(input.firstName);
  const links = {
    google: googleCalendarUrl(event),
    ics: icsUrl(event, input.origin),
  };
  const subject = subjectFor(event, kind);
  const text = [
    `Hi ${name},`,
    "",
    opener(kind),
    "",
    event.title,
    whenLabel(event),
    clockLabel(event),
    event.durationLabel,
    "",
    "Join on Zoom",
    event.zoom.joinUrl,
    `Meeting ID: ${event.zoom.meetingId}`,
    `Passcode: ${event.zoom.passcode}`,
    "",
    "Add to Google Calendar",
    links.google,
    "Download the calendar file",
    links.ics,
    "A calendar file is attached.",
    "",
    event.expectLine,
    "",
    "Russ",
  ].join("\n");

  const safeName = escapeHtml(name);
  const safeZoom = escapeHtml(event.zoom.joinUrl);
  const safeGoogle = escapeHtml(links.google);
  const safeIcs = escapeHtml(links.ics);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#FAF8F5;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(whenLabel(event))} at ${escapeHtml(clockLabel(event))}. Zoom link and passcode are inside.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;">
<tr>
<td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;">
<tr><td style="height:6px;background:#F2B705;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr>
<td style="padding:28px 28px 0;font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:1.2;color:#1A1714;">
<span style="color:#EF5D17;">russ</span>laggan
</td>
</tr>
<tr>
<td style="padding:20px 28px 8px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#2D2D2D;">
<p style="margin:0 0 12px;">Hi ${safeName},</p>
<p style="margin:0 0 16px;">${escapeHtml(opener(kind))}</p>
<p style="margin:0 0 4px;font-size:18px;line-height:1.35;color:#365F91;font-weight:bold;">${escapeHtml(event.title)}</p>
<p style="margin:0;">${escapeHtml(whenLabel(event))}<br>${escapeHtml(clockLabel(event))}<br>${escapeHtml(event.durationLabel)}</p>
</td>
</tr>
<tr>
<td style="padding:8px 28px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF8F5;border-left:4px solid #F2B705;border-radius:8px;">
<tr>
<td style="padding:16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#2D2D2D;">
<a href="${safeZoom}" style="color:#EF5D17;font-weight:bold;text-decoration:none;">Join on Zoom</a><br>
<span style="font-size:14px;color:#365F91;">${safeZoom}</span><br>
Meeting ID: <strong>${escapeHtml(event.zoom.meetingId)}</strong><br>
Passcode: <strong>${escapeHtml(event.zoom.passcode)}</strong>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td style="padding:8px 28px 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#2D2D2D;">
<p style="margin:0 0 12px;"><a href="${safeGoogle}" style="color:#365F91;">Add to Google Calendar</a><br>
<a href="${safeIcs}" style="color:#365F91;">Download the calendar file</a><br>
<span style="font-size:14px;color:#4A453F;">A calendar file is attached.</span></p>
<p style="margin:0 0 16px;">${escapeHtml(event.expectLine)}</p>
<p style="margin:0;">Russ</p>
</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;

  return { subject, text, html };
}

export function reminderInstant(event: WebinarEvent, kind: "day-before" | "hour-before"): Date {
  const start = eventStart(event).getTime();
  const delta = kind === "day-before" ? 24 * 60 * 60 * 1000 : 60 * 60 * 1000;
  return new Date(start - delta);
}

export function scheduleDecision(when: Date, now: Date): "past" | "beyond-window" | "schedule" | "send-now" {
  const delta = when.getTime() - now.getTime();
  if (delta <= 0) return "past";
  if (delta > RESEND_SCHEDULE_MAX_MS) return "beyond-window";
  if (delta < MIN_SCHEDULE_LEAD_MS) return "send-now";
  return "schedule";
}

function plannedEmail(input: {
  event: WebinarEvent;
  kind: WebinarEmailKind;
  firstName: string;
  origin: string;
  now: Date;
  sample: boolean;
}): PlannedWebinarEmail {
  const rendered = renderWebinarEmail(input);
  const planned: PlannedWebinarEmail = {
    kind: input.kind,
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
    ics: buildIcs(input.event),
    filename: icsFilename(input.event),
  };
  if (input.sample || input.kind === "confirmation") return planned;
  const when = reminderInstant(input.event, input.kind);
  const decision = scheduleDecision(when, input.now);
  if (decision === "past" || decision === "beyond-window") {
    planned.skip = decision;
    return planned;
  }
  if (decision === "schedule") planned.scheduledAt = when.toISOString();
  return planned;
}

export function planRegistrationEmails(input: {
  event: WebinarEvent;
  firstName: string;
  origin: string;
  now?: Date;
}): PlannedWebinarEmail[] {
  const now = input.now ?? new Date();
  const kinds: WebinarEmailKind[] = ["confirmation", "day-before", "hour-before"];
  return kinds.map((kind) => plannedEmail({ ...input, kind, now, sample: false }));
}

function warnSkip(eventId: string, kind: string, reason: string) {
  console.warn("webinar email skipped", { event: eventId, kind, reason });
}

function safeDetail(message: string): string | undefined {
  if (!message) return undefined;
  if (/@|re_[A-Za-z0-9]|api[_-]?key/i.test(message)) return undefined;
  return message.slice(0, 160);
}

async function deliverPlanned(
  planned: PlannedWebinarEmail[],
  input: { to: string; eventId: string; mailer: Mailer | null },
): Promise<SendWebinarResult> {
  const sent: SentWebinarEmail[] = [];
  const skipped: SkippedWebinarEmail[] = [];
  if (!input.mailer) {
    for (const email of planned) {
      skipped.push({ kind: email.kind, reason: "missing-api-key" });
    }
    warnSkip(input.eventId, "all", "missing-api-key");
    return { sent, skipped };
  }

  for (const email of planned) {
    if (email.skip) {
      skipped.push({ kind: email.kind, reason: email.skip });
      warnSkip(input.eventId, email.kind, email.skip);
      continue;
    }
    try {
      const result = await input.mailer({
        to: input.to,
        subject: email.subject,
        html: email.html,
        text: email.text,
        replyTo: emailReplyTo(),
        scheduledAt: email.scheduledAt,
        attachments: [
          {
            filename: email.filename,
            content: Buffer.from(email.ics, "utf8"),
            contentType: "text/calendar; charset=utf-8",
          },
        ],
      });
      if (!result.ok) {
        skipped.push({ kind: email.kind, reason: "failed" });
        warnSkip(input.eventId, email.kind, safeDetail(result.error) || "send-failed");
        continue;
      }
      sent.push({
        kind: email.kind,
        id: result.id,
        subject: email.subject,
        scheduledAt: email.scheduledAt,
      });
    } catch {
      skipped.push({ kind: email.kind, reason: "failed" });
      warnSkip(input.eventId, email.kind, "send-failed");
    }
  }
  return { sent, skipped };
}

export async function sendWebinarConfirmation(input: {
  webinar: WebinarRegistrationId;
  email: string;
  firstName: string;
  origin?: string;
  now?: Date;
  mailer?: Mailer | null;
}): Promise<SendWebinarResult> {
  const event = eventForRegistration(input.webinar);
  const planned = planRegistrationEmails({
    event,
    firstName: input.firstName,
    origin: input.origin || DEFAULT_ORIGIN,
    now: input.now,
  });
  const mailer = input.mailer === undefined ? resendMailerFromEnv() : input.mailer;
  return deliverPlanned(planned, { to: input.email, eventId: event.id, mailer });
}

export async function sendWebinarSample(input: {
  event: WebinarEvent;
  to: string;
  firstName: string;
  kind: WebinarEmailKind;
  origin: string;
  mailer?: Mailer | null;
}): Promise<SendWebinarResult> {
  const planned = [
    plannedEmail({
      event: input.event,
      kind: input.kind,
      firstName: input.firstName,
      origin: input.origin,
      now: new Date(),
      sample: true,
    }),
  ];
  const mailer = input.mailer === undefined ? resendMailerFromEnv() : input.mailer;
  return deliverPlanned(planned, { to: input.to, eventId: input.event.id, mailer });
}

export function resendMailerFromEnv(): Mailer | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  const resend = new Resend(apiKey);
  return async (message) => {
    try {
      const { data, error } = await resend.emails.send(
        {
          from: emailFrom(),
          to: message.to,
          subject: message.subject,
          html: message.html,
          text: message.text,
          replyTo: message.replyTo ?? emailReplyTo(),
          scheduledAt: message.scheduledAt,
          attachments: message.attachments?.map((file) => ({
            filename: file.filename,
            content: file.content,
            contentType: file.contentType,
          })),
        },
        message.idempotencyKey ? { idempotencyKey: message.idempotencyKey } : undefined,
      );
      if (error || !data?.id) {
        return { ok: false, error: safeDetail(error?.message || "") || "send failed" };
      }
      return { ok: true, id: data.id };
    } catch {
      return { ok: false, error: "send failed" };
    }
  };
}

export function headerSecretMatches(header: string | null, secret: string | undefined): boolean {
  const expected = secret?.trim() || "";
  const got = header?.trim() || "";
  if (!expected || !got) return false;
  const left = createHash("sha256").update(expected).digest();
  const right = createHash("sha256").update(got).digest();
  return timingSafeEqual(left, right);
}

export function cleanSampleName(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().replace(/\s+/g, " ").slice(0, 80);
  if (!trimmed) return "";
  if (!/^[\p{L}][\p{L}\p{M}'’.\- ]*$/u.test(trimmed)) return "";
  return trimmed;
}
