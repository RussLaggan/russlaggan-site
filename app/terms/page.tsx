import type { Metadata } from "next";
import { LEGAL_EMAIL, LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service | Russ Laggan",
  description: "The terms that apply when you use russlaggan.com, register for a webinar or buy a program from Russ Laggan.",
  alternates: { canonical: "https://www.russlaggan.com/terms" },
};

export default function Page() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        russlaggan.com (the &ldquo;Site&rdquo;) is operated by Laggan Holdings LLC (&ldquo;we,&rdquo; &ldquo;us&rdquo;). These Terms of Service
        (&ldquo;Terms&rdquo;) apply to your use of the Site and to webinars, coaching, consulting, training and other programs offered through it. By using the Site you agree to these Terms. If you do not agree, please do
        not use the Site.
      </p>

      <h2>Using the Site</h2>
      <p>
        You agree to use the Site lawfully, not to interfere with it or try to access it without permission, and to give accurate information when you fill in a form.
      </p>

      <h2>Programs, webinars and purchases</h2>
      <p>
        The price, what is included and the payment schedule for each program are shown on its page and at checkout. Payments are processed by Stripe. Fixed-term
        payment plans end after the stated number of payments. See our <a href="/refunds">Refund &amp; Cancellation Policy</a> for cancellations and refunds.
      </p>

      <h2>Webinars, emails and text messages</h2>
      <p>
        If you register for a webinar you agree to receive emails and text messages about it, as described next to the registration form. Message and data rates may
        apply. Reply STOP to opt out of texts, or use the unsubscribe link in any email.
      </p>

      <h2>No guarantee of results</h2>
      <p>
        Content, coaching and consulting are for general education and business development. Results depend on many factors, including your own effort, market and
        circumstances. We make no promise of any specific result, income or outcome. Nothing on the Site is legal, tax, financial or real estate licensing advice.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The Site, its content, the Spheramid System and related marks, books, videos, assessments and materials belong to Russ Laggan or his licensors. You may view and
        use them for your own personal or internal business use. You may not copy, resell, republish or build derivative products from them without written permission.
      </p>

      <h2>Third-party links and services</h2>
      <p>
        The Site links to and uses third-party services such as Stripe, YouTube, podcast platforms and Amazon. We are not responsible for their content or practices.
      </p>

      <h2>Disclaimers and limits of liability</h2>
      <p>
        The Site and its content are provided &ldquo;as is&rdquo; without warranties of any kind, to the fullest extent permitted by law. To the fullest extent
        permitted by law, we are not liable for indirect, incidental, special, consequential or punitive damages, or lost profits or data, and our total liability for any
        claim relating to the Site or a program is limited to the amount you paid us for that program in the 12 months before the claim.
      </p>

      <h2>Privacy</h2>
      <p>
        Our <a href="/privacy">Privacy Policy</a> and <a href="/cookies">Cookie Policy</a> explain how we handle personal information.
      </p>

      <h2>Changes</h2>
      <p>We may update these Terms. The &ldquo;Last updated&rdquo; date shows the latest version. Continued use of the Site means you accept the updated Terms.</p>

      <h2>Contact</h2>
      <p>
        Questions: <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
