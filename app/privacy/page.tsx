import type { Metadata } from "next";
import { LEGAL_EMAIL, LegalPage, PreferencesLink } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Russ Laggan",
  description: "How russlaggan.com collects, uses, shares and protects personal information, and your privacy choices and California rights.",
  alternates: { canonical: "https://www.russlaggan.com/privacy" },
};

export default function Page() {
  return (
    <LegalPage title="Privacy Policy" updated="December 18, 2026">
      <p>
        This Privacy Policy explains how Russ Laggan (&ldquo;we,&rdquo; &ldquo;us&rdquo;) collects, uses, shares and protects personal information when you
        visit russlaggan.com (the &ldquo;Site&rdquo;), register for a webinar, send us a message, or buy from us. Questions or requests: email{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Contact form.</strong> Your first and last name, email address, phone number (if you give it), the topic you pick, your message, and the page you
          were on.
        </li>
        <li>
          <strong>Webinar registration.</strong> Your first and last name, email address and phone number, the consent wording shown to you, the registration page,
          marketing parameters in the link you came from (such as utm_source and utm_campaign), the referring page, and the date and time you registered.
        </li>
        <li>
          <strong>Purchases and checkout.</strong> When you buy a program or service, payment is handled by Stripe. We receive your name, email address, billing
          details and what you bought. We do not receive or store your full card number.
        </li>
        <li>
          <strong>Automatic information.</strong> Our hosting provider and security tools log technical data such as IP address, browser type, device, pages
          requested and timestamps.
        </li>
        <li>
          <strong>Cookies, pixels and similar technologies.</strong> Only if you allow them. See &ldquo;Cookies, analytics and advertising&rdquo; below and our{" "}
          <a href="/cookies">Cookie Policy</a>.
        </li>
      </ul>

      <h2>How we use information</h2>
      <ul>
        <li>To answer your messages and deliver what you asked for, including webinar access, reminders and follow-up.</li>
        <li>To process payments, deliver purchases and provide support.</li>
        <li>To send emails and text messages you agreed to receive. You can opt out at any time (reply STOP to a text, or use the unsubscribe link in an email).</li>
        <li>To keep the Site secure, prevent abuse and fix problems.</li>
        <li>With your consent, to measure how the Site is used and to measure and target our advertising.</li>
        <li>To meet legal obligations.</li>
      </ul>

      <h2>Cookies, analytics and advertising</h2>
      <p>
        <strong>Tracking runs only after you consent.</strong> When you first visit, optional tracking is off. Until you choose &ldquo;Accept all&rdquo; or turn on a
        category in &ldquo;Manage preferences,&rdquo; the Site does not load analytics or advertising tags, and Google&rsquo;s consent signals for advertising and analytics
        storage are set to &ldquo;denied.&rdquo; We also treat a Global Privacy Control signal from your browser as a request to keep optional categories off.
      </p>
      <p>If you allow them, we may use:</p>
      <ul>
        <li>
          <strong>Google Analytics (GA4)</strong> to understand which pages are visited and how people find the Site (analytics category).
        </li>
        <li>
          <strong>Google Ads</strong> conversion and remarketing tags to measure ads and show our ads to people who visited the Site (marketing category).
        </li>
        <li>
          <strong>The Meta Pixel</strong> (Facebook and Instagram) to measure ads and to build audiences for <strong>retargeting</strong>, meaning showing you our ads on
          other sites and apps after you visit ours (marketing category).
        </li>
      </ul>
      <p>
        These providers may collect identifiers such as cookie IDs, IP address, device and browser details, and the pages you view, and may use them for their own
        purposes under their own privacy policies. You can change your choice at any time with the &ldquo;Cookie preferences&rdquo; link in the footer.
      </p>
      <p>
        <strong>Videos.</strong> Videos are loaded from YouTube only after you click play, using YouTube&rsquo;s privacy-enhanced domain (youtube-nocookie.com). Video
        thumbnails on this Site are stored on our own server, so nothing is requested from YouTube until you press play.
      </p>

      <h2>Who we share information with</h2>
      <p>We share personal information with service providers who help us run the Site and our business, only as needed for their service:</p>
      <ul>
        <li>Hosting and delivery (Vercel).</li>
        <li>Customer relationship management and messaging (HighLevel / GoHighLevel and SureSend) for webinar registrations, reminders and follow-up.</li>
        <li>Payment processing (Stripe).</li>
        <li>Email delivery (Resend) that sends your contact-form message, and the mailbox (Google Workspace) that receives it.</li>
        <li>Analytics and advertising providers listed above, only if you allow them.</li>
        <li>Professional advisers, and authorities where the law requires.</li>
      </ul>
      <p>
        We do not sell your personal information for money. Allowing marketing cookies and pixels can count as &ldquo;sharing&rdquo; for cross-context behavioral
        advertising or a &ldquo;sale&rdquo; under some state laws, so those stay off until you allow them and you can turn them off any time at{" "}
        <PreferencesLink>Do Not Sell or Share My Personal Information</PreferencesLink>. We do not knowingly sell or share the personal information of anyone under 16.
      </p>

      <h2>Retention</h2>
      <p>
        We keep personal information only as long as needed for the purposes above, including to meet legal, tax and accounting requirements, and then delete or
        de-identify it.
      </p>

      <h2>Your California privacy rights (CCPA/CPRA)</h2>
      <p>If you are a California resident you have the right to:</p>
      <ul>
        <li>know what personal information we collect, use, disclose and share, and request a copy;</li>
        <li>request deletion of personal information we collected from you, subject to legal exceptions;</li>
        <li>request correction of inaccurate personal information;</li>
        <li>opt out of the sale or sharing of your personal information (use the <PreferencesLink>Do Not Sell or Share My Personal Information</PreferencesLink> link, or send a Global Privacy Control signal);</li>
        <li>limit the use of sensitive personal information (we do not collect sensitive personal information beyond payment details handled by Stripe); and</li>
        <li>not be discriminated against for using these rights.</li>
      </ul>
      <p>
        To make a request, email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>. We may need to verify your identity before acting. You may use an authorized
        agent; we may ask for proof of their authority. We respond within the time the law requires (generally 45 days). Residents of other states may have similar
        rights and can use the same email address.
      </p>

      <h2>Security</h2>
      <p>We use reasonable safeguards, but no website or transmission is completely secure.</p>

      <h2>Children</h2>
      <p>The Site is not directed to children under 13, and we do not knowingly collect their personal information.</p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy. The &ldquo;Last updated&rdquo; date above shows the latest version.</p>

      <h2>Contact</h2>
      <p>
        Russ Laggan, <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
