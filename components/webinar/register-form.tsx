"use client";

import { useEffect, useId, useState } from "react";
import { UTM_KEYS, WEBINAR_CONSENT_TEXT, validateWebinarRegistration } from "@/lib/webinar-register";
import type { WebinarData } from "./types";

function pageUrl(data: WebinarData) {
  return `https://www.russlaggan.com${data.seo.path}`;
}

function joinLine(page: string) {
  return `Zoom link will be emailed after you register. ${page}`;
}

function googleHref(data: WebinarData) {
  const page = pageUrl(data);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: data.eventTitle,
    dates: `${data.calendarStart}/${data.calendarEnd}`,
    details: `${data.subtitle} ${joinLine(page)}`,
    location: page,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function icsEscape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function icsBody(data: WebinarData) {
  const page = pageUrl(data);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Russ Laggan//Webinar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${data.id}-2026-12-14@russlaggan.com`,
    "DTSTAMP:20261208T000000Z",
    `DTSTART:${data.calendarStart}`,
    `DTEND:${data.calendarEnd}`,
    `SUMMARY:${icsEscape(data.eventTitle)}`,
    `DESCRIPTION:${icsEscape(`${data.subtitle} ${joinLine(page)}`)}`,
    `LOCATION:${icsEscape(page)}`,
    `URL:${page}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

function downloadIcs(data: WebinarData) {
  const blob = new Blob([icsBody(data)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${data.id}-december-14.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function currentTracking() {
  const params = new URLSearchParams(window.location.search);
  const utm = { utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", utm_term: "" };
  for (const key of UTM_KEYS) utm[key] = params.get(key) ?? "";
  return { utm, pageUrl: window.location.href, referrer: document.referrer };
}

export function RegisterForm({ data }: { data: WebinarData }) {
  const consentId = useId();
  const [tracking, setTracking] = useState({
    utm: { utm_source: "", utm_medium: "", utm_campaign: "", utm_content: "", utm_term: "" },
    pageUrl: "",
    referrer: "",
  });
  const [sent, setSent] = useState(false);
  const [full, setFull] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setTracking(currentTracking());
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const live = currentTracking();
    setTracking(live);
    for (const key of UTM_KEYS) {
      const input = form.elements.namedItem(key);
      if (input instanceof HTMLInputElement) input.value = live.utm[key];
    }
    const pageInput = form.elements.namedItem("pageUrl");
    const referrerInput = form.elements.namedItem("referrer");
    if (pageInput instanceof HTMLInputElement) pageInput.value = live.pageUrl;
    if (referrerInput instanceof HTMLInputElement) referrerInput.value = live.referrer;

    const body = new FormData(form);
    const submission = {
      first: String(body.get("first") || ""),
      last: String(body.get("last") || ""),
      email: String(body.get("email") || ""),
      phone: String(body.get("phone") || ""),
      company: String(body.get("company") || ""),
      webinar: data.id,
      pageUrl: live.pageUrl,
      referrer: live.referrer,
      utm_source: live.utm.utm_source,
      utm_medium: live.utm.utm_medium,
      utm_campaign: live.utm.utm_campaign,
      utm_content: live.utm.utm_content,
      utm_term: live.utm.utm_term,
    };
    const parsed = validateWebinarRegistration(submission);
    if (!parsed.ok) {
      setError(parsed.message);
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/webinar-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string; ok?: boolean; message?: string };
      if (payload.error === "not_connected") {
        setError("Registration is not connected yet.");
        return;
      }
      if (payload.error === "full") {
        setFull(true);
        return;
      }
      if (payload.error === "rate_limited") {
        setError("Please wait a moment and try again.");
        return;
      }
      if (res.status === 400 && payload.message) {
        setError(payload.message);
        return;
      }
      if (!res.ok || payload.ok === false) {
        setError("Something went wrong. Please try again.");
        return;
      }
      if (String(body.get("company") || "").trim()) return;
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (full) {
    return (
      <article className="lattice-card wb-form">
        <p className="wb-err" role="alert">
          This webinar is full.
        </p>
      </article>
    );
  }

  if (sent) {
    return (
      <article className="lattice-card wb-form wb-thanks">
        <h3>You're registered.</h3>
        <p>Check your email for your confirmation and the link to join.</p>
        <p>Zoom link will be emailed after you register.</p>
        <div className="wb-cal">
          <a className="btn ghost" href={googleHref(data)} target="_blank" rel="noopener noreferrer">
            Add to Google Calendar
          </a>
          <button className="btn ghost" type="button" onClick={() => downloadIcs(data)}>
            Download .ics
          </button>
        </div>
      </article>
    );
  }

  return (
    <form className="lattice-card wb-form" onSubmit={onSubmit}>
      <div className="wb-hp" aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input type="hidden" name="webinar" value={data.id} />
      {UTM_KEYS.map((key) => (
        <input key={key} type="hidden" name={key} value={tracking.utm[key]} readOnly />
      ))}
      <input type="hidden" name="pageUrl" value={tracking.pageUrl} readOnly />
      <input type="hidden" name="referrer" value={tracking.referrer} readOnly />
      <div className="wb-row">
        <label>
          <span>
            First name <span className="wb-req">*</span>
          </span>
          <input name="first" required autoComplete="given-name" />
        </label>
        <label>
          <span>
            Last name <span className="wb-req">*</span>
          </span>
          <input name="last" required autoComplete="family-name" />
        </label>
      </div>
      <label>
        <span>
          Email <span className="wb-req">*</span>
        </span>
        <input type="email" name="email" required autoComplete="email" />
      </label>
      <label>
        <span>
          Phone <span className="wb-req">*</span>
        </span>
        <input type="tel" name="phone" required autoComplete="tel" inputMode="tel" aria-describedby={consentId} />
      </label>
      <p className="wb-under" id={consentId}>
        {WEBINAR_CONSENT_TEXT}
      </p>
      {error ? (
        <p className="wb-err" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn" type="submit" disabled={sending}>
        {sending ? "Saving your seat..." : "Save my seat"}
      </button>
      <p className="wb-under">Free. Register once and we'll email you the link to join.</p>
    </form>
  );
}
