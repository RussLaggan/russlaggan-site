import { site } from "@/site";
import type { WebinarData } from "./types";

export function eventSchema(data: WebinarData, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: data.seo.title,
    description: data.seo.description,
    startDate: data.seo.startDate,
    endDate: data.seo.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url },
    organizer: { "@id": `${site.url}/#person` },
    performer: [
      { "@type": "Person", name: "Russ Laggan", url: site.url },
      { "@type": "Person", name: "Brett K Moore" },
    ],
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      url,
      availability: "https://schema.org/InStock",
    },
    url,
  };
}

export function breadcrumbSchema(data: WebinarData, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${site.url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: data.seo.crumbName,
        item: url,
      },
    ],
  };
}
