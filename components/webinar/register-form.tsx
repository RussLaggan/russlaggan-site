"use client";

import { useState } from "react";
import { ZOOM_PLACEHOLDER } from "./hosts";
import type { WebinarData } from "./types";

function googleHref(data: WebinarData) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: data.eventTitle,
    dates: `${data.calendarStart}/${data.calendarEnd}`,
    details: `${data.subtitle} Join: ${ZOOM_PLACEHOLDER} ${data.seo.path}`,
    location: ZOOM_PLACEHOLDER,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function icsBody(data: WebinarData) {
  const page = `https://www.russlaggan.com${data.seo.path}`;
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
    `SUMMARY:${data.eventTitle}`,
    `DESCRIPTION:${data.subtitle} Join: ${ZOOM_PLACEHOLDER} ${page}`,
    `LOCATION:${ZOOM_PLACEHOLDER}`,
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

export function RegisterForm({ data }: { data: WebinarData }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const body = new FormData(form);
    setSending(true);
    try {
      const res = await fetch("/api/webinar-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first: String(body.get("first") || ""),
          last: String(body.get("last") || ""),
          email: String(body.get("email") || ""),
          phone: String(body.get("phone") || ""),
          company: String(body.get("company") || ""),
          webinar: data.id,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string; ok?: boolean };
      if (payload.error === "not_connected") {
        setError("Registration is not connected yet.");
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

  if (sent) {
    return (
      <article className="lattice-card wb-form wb-thanks">
        <h3>You're registered.</h3>
        <p>Check your email for your confirmation and the link to join.</p>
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
          Phone <span className="wb-opt">(optional)</span>
        </span>
        <input type="tel" name="phone" autoComplete="tel" />
      </label>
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
