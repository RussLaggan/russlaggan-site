/**
 * Preview notes for AI Operator and Operator Elite.
 * Rendered only when showNeedsRussOk() is true.
 * Vercel production sets VERCEL_ENV to "production", which hides this block.
 * Preview, development, and a local machine leave it visible.
 *
 * AI Operator is $497 a month, the same amount the live Stripe prices bill.
 * Operator Elite is $997 a month, all-in.
 */

export function showNeedsRussOk(env: string | undefined = process.env.VERCEL_ENV): boolean {
  return env !== "production";
}

export const NEEDS_RUSS_OK = {
  label: "NEEDS RUSS OK",
  intro:
    "These notes are for Russ and Brett. They are not part of the public cards. The page presents AI Operator at $497 a month and Operator Elite at $997 a month, all-in. Hour caps, the minimum term, and the reply time stay here until Russ signs off. This block is omitted when VERCEL_ENV is production.",
  capsTitle: "Proposed scope caps",
  caps: [
    "12 team production hours a month, no rollover.",
    "Russ's time capped at 2 hours a month: the strategy call, plus up to 60 minutes on camera or co-hosting. This protects the $1,500/month coaching offer.",
    "Reply within 1 business day, by email or chat.",
    "1 revision round per deliverable (2 in the first month while we learn your voice).",
    "3-month minimum, then month to month, 30 days' notice.",
    "First 90 days: a cap of 3 Operator Elite clients. Keep this in the notes. It is not on the public card.",
  ],
  wordingTitle: "Alternate wording (needs Russ's OK). Default is the live line.",
  wordingIntro: "The live line stays on the page everywhere it already appears. Nothing in this block replaces it.",
  liveLine: "ongoing maintenance, additional training, updates, and troubleshooting",
  liveAppearances: [
    'Partnership lede: "AI Operator then stays on for maintenance, additional training, updates, and troubleshooting through month 12."',
    "Months 2 through 12 bullets: Ongoing maintenance. Additional training. Updates as the tools change. Troubleshooting.",
    'How it works, partnership: "On the 12-month partnership, AI Operator is $497 a month for 12 months, starting next month. It covers ongoing maintenance, additional training, updates, and troubleshooting."',
    'How it works, AI Operator add-on: "It covers ongoing maintenance, additional training, updates, and troubleshooting."',
    'FAQ: "After month 1, AI Operator on the 12-month partnership includes ongoing maintenance, additional training, updates, and troubleshooting."',
  ],
  options: [
    {
      id: "A",
      heading: "Option A, recommended",
      body: "After month 1: one 60-minute group update and training each month (recorded), plus up to 2 hours of troubleshooting on what we built. We reply within 2 business days, by email or chat. Hours don't roll over. Done-for-you writing, posting, and website changes aren't in this plan.",
    },
    {
      id: "B",
      heading: "Option B",
      body: "Each month after setup: one recorded 60-minute group session on what changed in AI, and up to 2 hours of troubleshooting on the system we built. We reply within 2 business days. This is training and support on what we built. You run the system.",
    },
    {
      id: "C",
      heading: "Option C",
      body: "Monthly: one 60-minute group training (recorded) and up to 2 hours of troubleshooting on what we built, with a 2-business-day reply. Hours don't roll over. Anything beyond that gets a quote first.",
    },
  ],
  trackConflict:
    'The buildout list still says: "Optional AI Operator ($497/month, month to month): monthly AI updates and extra training to keep you current, help learning more and troubleshooting issues, and done-for-you system updates so it always runs on the newest improvements." Option A says done-for-you writing, posting, and website changes are not in the base plan. That sentence was renamed from AI Done Track. It was not rewritten. If Option A is chosen, that sentence has to be decided too.',
  openTitle: "Open questions",
  open: [
    "Black Friday and Cyber Monday stay at $497 a month. Operator Elite is $997 a month, all-in. The $497 a month AI Operator fee is not added on top of Operator Elite. This preview does not retire the partnership or the buildout add-on. Checkout on the sale pages is unchanged.",
    "An earlier draft recommended keeping Elite off the menu for 90 days. Russ decided to list it on this page now. There is still no self-serve checkout. Operator Elite is $997 a month, all-in.",
    "A mid-term move from the partnership onto Operator Elite was drafted and is not decided. The FAQ stays non-committal on purpose.",
    "A new site-wide interest pill was not added. Apply / book a call uses the existing AI Done interest.",
    "Who does the crew work is still open. No person's name is on the public card.",
    "Group-split pricing and mastermind ideas are not on this page. Out-of-scope rates stay off this page.",
    "Do not name a brokerage on the page. Attraction webinars that recruit need the broker relationship, compensation, and IP cleared before any webinar is sold.",
  ],
};
