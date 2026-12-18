import type { Metadata } from "next";
import { LEGAL_EMAIL, LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Do Not Sell or Share My Personal Information | Russ Laggan",
  description: "Opt out of the sale or sharing of your personal information on russlaggan.com.",
  alternates: { canonical: "https://www.russlaggan.com/do-not-sell" },
};

export default function Page() {
  return (
    <LegalPage title="Do Not Sell or Share My Personal Information">
      <p>russlaggan.com (the &ldquo;Site&rdquo;) is operated by Laggan Holdings LLC (&ldquo;we,&rdquo; &ldquo;us&rdquo;).</p>
      <p>
        We do not sell your personal information for money. Marketing cookies and pixels (such as the Meta Pixel and Google Ads) can count as
        &ldquo;sharing&rdquo; or &ldquo;selling&rdquo; under California and other state laws. They are off by default on this Site and load only if you allow the
        marketing category.
      </p>
      <p>
        <button type="button" className="btn legal-btn" data-cc="show-preferencesModal">
          Open cookie preferences
        </button>
      </p>
      <p>
        Choose &ldquo;Reject all,&rdquo; or leave &ldquo;Marketing and retargeting&rdquo; off, to opt out. Your browser&rsquo;s Global Privacy Control signal is also honored.
        If the button does not work, email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> with the subject &ldquo;Do Not Sell or Share&rdquo; and we will
        process your request. More detail is in our <a href="/privacy">Privacy Policy</a> and <a href="/cookies">Cookie Policy</a>.
      </p>
    </LegalPage>
  );
}
