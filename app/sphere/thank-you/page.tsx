import type { Metadata } from "next";
import Stripe from "stripe";
import { sphereThankYouState, type SphereThankYou } from "@/lib/sphere";
import { CONTACT_EMAIL, PAGE, THANK_YOU } from "../copy";

export const metadata: Metadata = {
  title: `You're in | ${PAGE.title}`,
  description: "Your Sphere enrollment is in. We'll reach out the next business day to kick off your sphere capture and GoHighLevel setup.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function isSessionId(value: string): boolean {
  return /^cs_[A-Za-z0-9_]+$/.test(value) && value.length <= 255;
}

async function loadThankYouSession(sessionId: string) {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !isSessionId(sessionId)) return null;
  const stripe = new Stripe(secret);
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      mode: session.mode,
      payment_status: session.payment_status,
      metadata: session.metadata,
    };
  } catch (error) {
    console.error("sphere thank-you session lookup failed", error instanceof Error ? error.message : "error");
    return null;
  }
}

function labelFor(state: SphereThankYou): string {
  if (state === "enrolled") return "Payment received";
  if (state === "pending") return "Payment clearing";
  if (state === "mismatch") return "Checkout";
  return "Sphere";
}

function ledeFor(state: SphereThankYou): string {
  if (state === "mismatch") return THANK_YOU.mismatch;
  if (state === "pending") return THANK_YOU.pending;
  if (state === "enrolled") return THANK_YOU.enrolled;
  return THANK_YOU.unverified;
}

function MailLink() {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      style={{ color: "#1a4e8c", textDecoration: "underline", textUnderlineOffset: "3px" }}
    >
      {CONTACT_EMAIL}
    </a>
  );
}

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  const session = sessionId ? await loadThankYouSession(sessionId) : null;
  const state = sphereThankYouState(session);
  const title = state === "mismatch" ? "We need to look at this checkout." : THANK_YOU.title;
  const lede = ledeFor(state);

  return (
    <div className="field">
      <section className="section" style={{ paddingTop: "72px", paddingBottom: "96px" }}>
        <div className="wrap" style={{ maxWidth: "720px" }}>
          <p className="label">{labelFor(state)}</p>
          <h1>{title}</h1>
          <p className="lede">{lede}</p>
          {state === "mismatch" ? (
            <p style={{ marginTop: "28px" }}>
              <MailLink />
            </p>
          ) : (
            <div className="lattice-card" style={{ marginTop: "28px" }}>
              <h3>What happens next</h3>
              <ol style={{ margin: "8px 0 0", paddingLeft: "20px", color: "var(--muted)", lineHeight: 1.6 }}>
                <li>{THANK_YOU.receipt}</li>
                <li>{THANK_YOU.next}</li>
                <li>
                  {THANK_YOU.questions}: <MailLink />
                </li>
              </ol>
            </div>
          )}
          <p style={{ marginTop: "28px" }}>
            <a className="btn" href="/sphere">
              Back to Sphere
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
