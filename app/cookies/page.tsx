import type { Metadata } from "next";
import { LEGAL_EMAIL, LegalPage, PreferencesLink } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Cookie Policy | Russ Laggan",
  description: "The cookies, pixels and similar technologies russlaggan.com uses, and how to control them.",
  alternates: { canonical: "https://www.russlaggan.com/cookies" },
};

export default function Page() {
  return (
    <LegalPage title="Cookie Policy">
      <p>
        russlaggan.com (the &ldquo;Site&rdquo;) is operated by Laggan Holdings LLC (&ldquo;we,&rdquo; &ldquo;us&rdquo;). This policy explains the cookies and similar technologies on the Site and how you control them. See our <a href="/privacy">Privacy Policy</a> for how we
        handle personal information.
      </p>

      <h2>Your choices</h2>
      <p>
        Optional cookies and pixels are off until you choose. Use <PreferencesLink>Cookie preferences</PreferencesLink> (also in the footer) to accept all, reject all, or
        pick categories, and to change your mind at any time. You can also block cookies in your browser settings. If your browser sends a Global Privacy Control
        signal, we keep optional categories off.
      </p>

      <h2>Categories</h2>
      <h3>Strictly necessary (always on)</h3>
      <p>Needed for the Site to work and to remember your choice.</p>
      <ul>
        <li>
          <strong>cc_cookie</strong> (this site, up to 6 months): stores your cookie choices.
        </li>
        <li>
          <strong>Local storage</strong> on the 30 Points page: keeps your daily counts on your own device. It is not sent to us.
        </li>
        <li>
          <strong>Stripe</strong> sets its own cookies on checkout.stripe.com when you pay, to process the payment and prevent fraud.
        </li>
      </ul>

      <h3>Analytics (off until you allow)</h3>
      <ul>
        <li>
          <strong>Google Analytics (GA4)</strong>: cookies such as _ga and _ga_* (up to 2 years) measure visits and page views. Loaded only if enabled and you allow analytics.
        </li>
      </ul>

      <h3>Marketing and retargeting (off until you allow)</h3>
      <ul>
        <li>
          <strong>Meta Pixel</strong>: cookies such as _fbp and _fbc (up to 90 days) measure ads and build retargeting audiences.
        </li>
        <li>
          <strong>Google Ads</strong>: cookies such as _gcl_* and IDE measure ad conversions and support remarketing.
        </li>
      </ul>
      <p>The analytics and marketing tags above load only if they are enabled on the Site and you have allowed the matching category.</p>

      <h3>Embedded video</h3>
      <p>
        Videos load from YouTube (youtube-nocookie.com) only after you click play. Before that, no request is made to YouTube.
      </p>

      <h2>Contact</h2>
      <p>
        Questions: <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
