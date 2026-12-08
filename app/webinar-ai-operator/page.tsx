import type { Metadata } from "next";
import { breadcrumbSchema, eventSchema } from "@/components/webinar/schema";
import { site } from "@/site";
import { data } from "./data";
import { PageView } from "./view";

const title = data.seo.title;
const description = data.seo.description;
const url = `${site.url}${data.seo.path}`;
const image = `${site.url}/images/russ-home.webp`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    type: "website",
    siteName: site.name,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema(data, url)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(data, url)) }} />
      <PageView />
    </>
  );
}
