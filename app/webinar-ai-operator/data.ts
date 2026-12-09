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
    "Hosted by Russ Laggan and co-led by Brett K Moore. You don't need another AI class. You need AI that actually works for your business. We set it up for you. You just use it. It's 45 minutes.",
  heroLine:
    "It's free and useful, and yes, we'll tell you about what we sell at the end: AI Done, where we set AI up for your business.",
  positioning:
    "Most people don't have an AI problem. They don't have a system. They open ChatGPT, write one thing, get something kinda okay, and go back to doing it the old way. Nothing repeats. Nothing saves real time. On Monday, December 14 at 1 PM Eastern, Russ Laggan and Brett K Moore walk through the 10 problems agents and local business owners bump into with AI: what they look like, what they cost, and that we fix them. We set it up for you. You just use it.",
  learn: [
    "You try it once in a while, with no system, so it never saves you time.",
    "You use it like a smarter search, then go back to the old way.",
    "What it writes sounds like everyone else.",
    "You don't have time to learn the tools.",
    "You're paying for too many tools, and none of them run the work.",
    "It doesn't know your business, or how you sound.",
    "You're not sure where client data goes once you paste it in.",
    "Follow-up still depends on you remembering, so leads sit.",
    "Nothing connects to your CRM or your calendar.",
    "Every chat starts over, so you explain the business again.",
  ],
  when: "Monday, December 14, 2026. About 45 minutes. We start on time.",
  times: [
    { zone: "Eastern", time: "1:00 pm" },
    { zone: "Central", time: "12:00 pm" },
    { zone: "Mountain / Arizona", time: "11:00 am" },
    { zone: "Pacific", time: "10:00 am" },
  ],
  note: "Free to attend. At the end, we'll tell you about AI Done, the done-for-you setup we sell. Nothing in this session is a promise of income or results.",
  bridge: {
    heading: "Stay for 2 PM: Best Known Brand",
    body: "The 1 PM hour is the problems in how you work. At 2, Brett and I are back on the problems in how you get found.",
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
      "A free live webinar with Russ Laggan and Brett K Moore on Monday, December 14 at 1:00 PM Eastern, on the 10 problems agents and local business owners bump into with AI. We set it up for you. You just use it.",
    path: "/webinar-ai-operator",
    crumbName: "AI Done Webinar",
    startDate: "2026-12-14T13:00:00-05:00",
    endDate: "2026-12-14T13:45:00-05:00",
  },
};
