"use client";

import { useEffect, useState } from "react";
import { BUILDOUT, NOTICES } from "./copy";

export function BuyButton({
  label = "Start the 12-month partnership",
  plan = "partnership",
  variant = "solid",
  trackOption = false,
  promo,
  from,
  className,
}: {
  label?: string;
  plan?: "partnership" | "buildout";
  variant?: "solid" | "ghost";
  trackOption?: boolean;
  /** Opt-in sale flag. The server maps it to its own promotion code. */
  promo?: "bf";
  /** Sale page to return to after cancel or error. The server accepts only its allow-list. */
  from?: "/black-friday" | "/cyber-monday";
  className?: string;
}) {
  return (
    <form action="/api/bkb-checkout" method="post" className={trackOption ? "bkb-buy has-addon" : "bkb-buy"}>
      <input type="hidden" name="plan" value={plan} />
      {promo ? <input type="hidden" name="promo" value={promo} /> : null}
      {from ? <input type="hidden" name="from" value={from} /> : null}
      {trackOption ? (
        <label className="bkb-track-opt">
          <input type="checkbox" name="addon" value="track" />
          <span>{BUILDOUT.trackOption}</span>
        </label>
      ) : null}
      <button className={className || (variant === "ghost" ? "btn ghost" : "btn")} type="submit">
        {label}
      </button>
    </form>
  );
}

export function CheckoutNotice() {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("checkout") || "";
    setNotice(NOTICES[reason as keyof typeof NOTICES] || "");
  }, []);
  if (!notice) return null;
  return (
    <p className="bkb-notice" role="status">
      {notice}
    </p>
  );
}
