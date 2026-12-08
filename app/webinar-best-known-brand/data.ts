import type { WebinarData } from "@/components/webinar/types";

/** CRM tag for this page. Change this if the SureSend automation name changes. */
export const WEBINAR_TAG = "Webinar Dec 14 Best Known Brand Registered";

export const data: WebinarData = {
  id: "best-known-brand",
  crumb: "Best Known Brand Webinar",
  titleLead: "Best Known Brand: Why Good Agents Don't Get ",
  titleEm: "Found",
  titleTail: " in Their Own Market",
  subtitle:
    "Hosted by Russ Laggan and co-led by Brett K Moore. Being good at what you do isn't enough anymore. You have to be the one people find. 45 minutes on why most people aren't, and what it's costing them.",
  positioning:
    "Being good at what you do isn't enough anymore. You have to be the one people find. Your next client is asking ChatGPT, Grok, and Google who to hire. Those tools name a few people. If you're not one of them, you never even knew you lost the deal. On Monday, December 14 at 2 PM Eastern, Russ Laggan and Brett K Moore are covering the 10 problems that keep agents and local businesses invisible in their own market.",
  learn: [
    "Invisible in AI search answers",
    "Not in the Map Pack",
    "A website that's just a template",
    "Competitors outranking you",
    "Inconsistent profiles and reviews",
    "Renting your leads from portals and paid ads",
    "A sphere that forgets you",
    "No clear brand story",
    "Content that doesn't build authority",
    "You don't own your digital real estate",
  ],
  when: "Monday, December 14, 2026. About 45 minutes. We start on time.",
  times: [
    { zone: "Eastern", time: "2:00 pm" },
    { zone: "Central", time: "1:00 pm" },
    { zone: "Mountain / Arizona", time: "12:00 pm" },
    { zone: "Pacific", time: "11:00 am" },
  ],
  bridge: {
    heading: "Missed the 1 PM AI Done session?",
    body: "Webinar 1 fixes how you work. Webinar 2 fixes how you get found. They're built to go together.",
    href: "/webinar-ai-operator",
    cta: "See the AI Done webinar",
    button: false,
  },
  eventTitle: "Best Known Brand: Why Good Agents Don't Get Found in Their Own Market",
  calendarStart: "20261214T190000Z",
  calendarEnd: "20261214T194500Z",
  seo: {
    title: "Free Best Known Brand Webinar, December 14 | Russ Laggan",
    description:
      "A free live webinar with Russ Laggan and Brett K Moore on Monday, December 14 at 2:00 PM Eastern, on the 10 problems that keep agents and local businesses invisible in their own market.",
    path: "/webinar-best-known-brand",
    crumbName: "Best Known Brand Webinar",
    startDate: "2026-12-14T14:00:00-05:00",
    endDate: "2026-12-14T14:45:00-05:00",
  },
};
