"use client";

import { useEffect, useState } from "react";
import { CTA, CTA_NOTE, NOTICES } from "./copy";

/**
 * Posts the base Sphere subscription.
 * Pass aiDoneLabel once that bolt-on price is decided. The field is addon=ai-done.
 * Checkout ignores it until STRIPE_SPHERE_AI_DONE_PRICE_ID is set.
 */
export function BuyButton({
  aiDoneLabel,
  className,
}: {
  aiDoneLabel?: string;
  className?: string;
}) {
  return (
    <form action="/api/sphere-checkout" method="post" className={className ? `sphere-buy ${className}` : "sphere-buy"}>
      {aiDoneLabel ? (
        <label className="sphere-addon">
          <input type="checkbox" name="addon" value="ai-done" />
          <span>{aiDoneLabel}</span>
        </label>
      ) : null}
      <button className="btn" type="submit">
        {CTA}
      </button>
      <p className="sphere-note">{CTA_NOTE}</p>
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
    <p className="sphere-notice" role="status">
      {notice}
    </p>
  );
}
