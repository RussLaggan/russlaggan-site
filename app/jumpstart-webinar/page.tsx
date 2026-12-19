import type { Metadata } from "next";
import { site } from "@/site";
import { PAGE, faq } from "./copy";
import { PageView } from "./view";
import "@/components/webinar/webinar.css";
import "../jumpstart-preview.css";

const title = `${PAGE.title} | ${site.name}`;
const description = PAGE.description;
const url = `${site.url}/jumpstart-webinar`;

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <PageView />
    </>
  );
}
