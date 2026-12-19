"use client";

import { useId, useState } from "react";
import { REGISTER } from "./copy";

export function RegisterForm() {
  const consentId = useId();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const body = new FormData(form);
    const first = String(body.get("first") || "").trim();
    const last = String(body.get("last") || "").trim();
    const email = String(body.get("email") || "").trim();
    const phone = String(body.get("phone") || "").trim();
    const session = String(body.get("session") || "").trim();
    const company = String(body.get("company") || "").trim();

    if (company) return;
    if (!first) {
      setError("Enter your first name.");
      return;
    }
    if (!last) {
      setError("Enter your last name.");
      return;
    }
    if (!email || !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (phone) {
      const digits = phone.replace(/\D/g, "").length;
      if (digits < 10 || digits > 15) {
        setError("Enter a phone number with 10 to 15 digits, or leave it blank.");
        return;
      }
    }
    if (session !== REGISTER.sessionValue) {
      setError("Pick the session.");
      return;
    }

    setSending(true);
    window.setTimeout(() => {
      setSent(true);
      setSending(false);
    }, 250);
  }

  if (sent) {
    return (
      <article className="lattice-card wb-form wb-thanks">
        <h3>{REGISTER.thanksTitle}</h3>
        <p>{REGISTER.thanksBody}</p>
      </article>
    );
  }

  return (
    <form className="lattice-card wb-form jp-form" onSubmit={onSubmit} noValidate>
      <div className="wb-hp" aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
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
        <input type="tel" name="phone" autoComplete="tel" inputMode="tel" aria-describedby={consentId} />
      </label>
      <label>
        <span>
          {REGISTER.sessionLabel} <span className="wb-req">*</span>
        </span>
        <select name="session" required defaultValue={REGISTER.sessionValue}>
          <option value={REGISTER.sessionValue}>{REGISTER.sessionValue}</option>
        </select>
      </label>
      <p className="wb-under" id={consentId}>
        Phone is optional. If you add it, I may text you about this training. Message and data rates may apply.
      </p>
      {error ? (
        <p className="wb-err" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn" type="submit" disabled={sending}>
        {sending ? REGISTER.sending : REGISTER.submit}
      </button>
      <p className="wb-under">{REGISTER.under}</p>
      <p className="wb-under">{REGISTER.previewNote}</p>
    </form>
  );
}
