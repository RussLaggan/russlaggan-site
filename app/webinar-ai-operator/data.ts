import type { WebinarData } from "@/components/webinar/types";

/** CRM tag for this page. Change this if the SureSend automation name changes. */
export const WEBINAR_TAG = "Webinar Dec 14 AI Operator Registered";

export const data: WebinarData = {
  id: "ai-operator",
  crumb: "AI Done Webinar",
  titleLead: "AI Done: The 10 ",
  titleEm: "Problems",
  titleTail: " People Bump Into With AI",
  subtitle:
    "Hosted by Russ Laggan and co-led by Brett K Moore. You don't need another AI class. You need AI that actually works for your business. No prompts. No training. 45 minutes.",
  positioning:
    "Most people don't have an AI problem. They have a recipe problem. They open ChatGPT, write one thing, get something kinda okay, and go back to doing it the old way. No system. Nothing that repeats. Nothing that saves real time. On Monday, December 14 at 1 PM Eastern, Russ Laggan and Brett K Moore are walking through the 10 problems agents and local business owners bump into with AI. What they look like, what they're costing you, and the fact that they can be fixed. No prompts. No training.",
  learn: [
    "Dabbling with no recipe",
    "Using AI like an advanced Google search",
    "Content that sounds like everyone else",
    "No time to learn the tools",
    "Too many tools, too many subscriptions",
    "AI doesn't know your business or your voice",
    "Privacy and data worries",
    "Follow-up and lead response gaps",
    "Nothing talks to your CRM or calendar",
    "Starting over every single chat",
  ],
  when: "Monday, December 14, 2026. About 45 minutes. We start on time.",
  times: [
    { zone: "Eastern", time: "1:00 pm" },
    { zone: "Central", time: "12:00 pm" },
    { zone: "Mountain / Arizona", time: "11:00 am" },
    { zone: "Pacific", time: "10:00 am" },
  ],
  bridge: {
    heading: "Stay for 2 PM: Best Known Brand",
    body: "Webinar 1 fixes how you work. Webinar 2 fixes how you get found. At 2 o'clock, Brett and I are back, and we're talking about the other half. How you get found.",
    href: "/webinar-best-known-brand",
    cta: "Save my seat for 2 PM",
    button: true,
  },
  eventTitle: "AI Done: The 10 Problems People Bump Into With AI",
  calendarStart: "20261214T180000Z",
  calendarEnd: "20261214T184500Z",
  seo: {
    title: "Free AI Done Webinar, December 14 | Russ Laggan",
    description:
      "A free live webinar with Russ Laggan and Brett K Moore on Monday, December 14 at 1:00 PM Eastern, on the 10 problems agents and local business owners bump into with AI. No prompts. No training.",
    path: "/webinar-ai-operator",
    crumbName: "AI Done Webinar",
    startDate: "2026-12-14T13:00:00-05:00",
    endDate: "2026-12-14T13:45:00-05:00",
  },
};
