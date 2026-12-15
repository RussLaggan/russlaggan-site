import type { Metadata } from "next";
import { site } from "@/site";
import { PAGE, faq } from "./copy";
import { PageView } from "./view";
import "./sphere.css";

const title = `${PAGE.title} | ${site.name}`;
const description = PAGE.description;
const url = `${site.url}/sphere`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    title,
    description,
    url,
    type: "website",
    siteName: site.name,
    images: [{ url: "/images/russ-portrait.webp", alt: "Russ Laggan" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/russ-portrait.webp"],
  },
};

const offerSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: PAGE.title,
  serviceType: "Sphere of influence CRM setup",
  provider: {
    "@type": "Organization",
    name: "RunMySphere",
    email: "russ@russlaggan.com",
    url: site.url,
  },
  url,
  description,
  offers: {
    "@type": "Offer",
    name: "Sphere Month 1",
    price: "97",
    priceCurrency: "USD",
    url,
    description: "$97 for Month 1, then $497 per month starting Month 2. Month to month. Cancel anytime.",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(offerSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <PageView />
    </>
  );
}
