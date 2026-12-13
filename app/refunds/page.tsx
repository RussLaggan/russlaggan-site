import type { Metadata } from "next";
import { LEGAL_EMAIL, LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | Russ Laggan",
  description: "How cancellations and refund requests work for programs bought on russlaggan.com.",
  alternates: { canonical: "https://www.russlaggan.com/refunds" },
};

export default function Page() {
  return (
    <LegalPage title="Refund &amp; Cancellation Policy">
      <p>
        This policy covers programs bought through russlaggan.com, including AI Done and coaching. The price and payment schedule are shown on each program page and at
        checkout, and Stripe emails you a receipt.
      </p>

      <h2>Cancelling</h2>
      <ul>
        <li>
          <strong>Optional monthly add-ons</strong> (such as AI Done Track) are month to month. You can cancel anytime. Cancel before your next billing date to avoid the
          next charge.
        </li>
        <li>
          <strong>Fixed-term payment plans</strong> (such as the 12-month AI Done partnership and the 3-month coaching plan) are a set number of payments that stop on
          their own after the last one. To ask to end a plan early, email us. We will tell you what applies to your plan.
        </li>
        <li>
          <strong>One-time purchases</strong> (such as the AI Done buildout) are a single payment and nothing renews.
        </li>
        <li>
          <strong>Free webinars</strong> cost nothing to join and can be left at any time.
        </li>
      </ul>

      <h2>Refund requests</h2>
      <p>
        To request a cancellation or ask about a refund, email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> from the address you used at checkout, with your
        name and what you bought. We review each request individually and reply in writing. Approved refunds go back to your original payment method through Stripe;
        your bank may take several business days to show it.
      </p>

      <h2>Contact</h2>
      <p>
        Questions: <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>. See also our <a href="/terms">Terms of Service</a>.
      </p>
    </LegalPage>
  );
}
