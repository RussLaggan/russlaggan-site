import type { Metadata } from "next";
import { LEGAL_EMAIL, LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | Russ Laggan",
  description: "All sales are final except where required by law.",
  alternates: { canonical: "https://www.russlaggan.com/refunds" },
};

export default function Page() {
  return (
    <LegalPage title="Refund &amp; Cancellation Policy">
      <p>All sales are final except where required by law.</p>

      <h2>Contact</h2>
      <p>
        Questions: <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>. See also our <a href="/terms">Terms of Service</a>.
      </p>
    </LegalPage>
  );
}
