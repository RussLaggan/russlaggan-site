/**
 * Shared AI Done page copy.
 * Voice is "we". No em dashes.
 * SUBTITLE is the only subtitle. Names, photos, and biographies stay in the site file that renders this copy.
 *
 * AI Operator is presented at $500 a month. Stripe checkout still bills the live
 * $497 prices. Checkout submit text and the thank-you stay on $497 so they match
 * the charge. The preview notes call out that gap.
 */

export const SUBTITLE =
  "You still don't have a full system that's integrated, fully functional, and saving you time. It feels like you keep beating your head against a brick wall.";

export const PAGE = {
  title: "AI Done: 1-Month Buildout",
  description:
    "AI Done: 12-Month Partnership is a $2,500 setup today, then AI Operator at $500 a month for 12 months starting next month. Or choose the 1-month buildout for $4,500, paid once. After a buildout, AI Operator is an optional $500 a month, month to month. Operator Elite is $1,000 a month, all-in, by application.",
};

export const HERO = {
  label: "AI Done · 1-Month Buildout",
  titleLead: "Started with AI but keep getting ",
  titleEm: "stuck?",
  solve: "We solve that.",
  primaryCta: "Start AI Done",
  note: "$4,500 one time. About 30 days of consulting and systems buildout. No subscription and nothing renews.",
};

export const OPTIONS = {
  label: "How you start",
  title: "A year together, or one month.",
  intro:
    "We start with the AI you already use and get it set up right, then add the Grok and Claude workflows we use in our own business. The 12-month partnership is the one we recommend. The 1-month buildout is a single payment if you want the setup only. After a buildout, AI Operator is optional at $500 a month. If you want the work done for you, Operator Elite is $1,000 a month, all-in, by application. The $500 a month AI Operator fee is not added on top.",
};

export const PARTNERSHIP = {
  id: "partnership",
  badge: "Recommended",
  name: "AI Done: 12-Month Partnership",
  summary:
    "Month 1 is consulting and the full systems buildout. AI Operator then stays on for maintenance, additional training, updates, and troubleshooting through month 12.",
  monthOneLabel: "Month 1, the full systems buildout",
  ongoingLabel: "Months 2 through 12: AI Operator",
  price: "$2,500",
  priceCaption: "setup today",
  thenPrice: "then AI Operator, $500 a month",
  thenCaption: "for 12 months starting next month",
  terms:
    "$2,500 setup today, then AI Operator at $500 a month for 12 months starting next month. Monthly billing ends after those 12 payments. Continuing after that is optional, month to month, at $500.",
  cta: "Start the 12-month partnership",
};

export const BUILDOUT = {
  id: "buildout",
  name: "AI Done: 1-Month Buildout",
  summary: "About 30 days of consulting and systems setup. One payment. No subscription.",
  includedLabel: "What the month includes",
  price: "$4,500",
  priceCaption: "one time",
  terms: "About 30 days. One payment of $4,500. No subscription and nothing renews unless you add AI Operator below.",
  cta: "Start the 1-month buildout",
  trackOption: "Add AI Operator: $500/month starting next month. Month to month, cancel anytime.",
};

export const ELITE = {
  id: "elite",
  eyebrow: "By application",
  name: "Operator Elite",
  summary:
    "For clients who keep asking us to do the work for them. Everything in the AI Done buildout, plus our crew runs one growth recipe for you every month.",
  allIn: "Operator Elite is $1,000 a month, all-in. The $500 a month AI Operator fee is not added on top.",
  monthOneLabel: "Month 1, the full systems buildout (same as AI Done today)",
  skipMonthOne: "If you're already an AI Done client, you skip month 1.",
  monthlyLabel: "Every month after that",
  monthly: [
    'The monthly group "What changed in AI" update and training (60 minutes, recorded)',
    "A monthly one-on-one strategy call with Russ (up to 60 minutes)",
    "One production lane, run for you. Pick a lane. You can switch once a quarter with 30 days' notice.",
  ],
  laneALabel: "Lane A: Content",
  laneA: [
    "1 newsletter, written, built, and sent",
    "1 PREP record session (plan, record, edit, post), up to 60 minutes",
    "Up to 8 edited short clips, posted to up to 3 platforms",
    "Up to 2 website content updates",
  ],
  laneBLabel: "Lane B: Attraction",
  laneB: [
    "2 webinars a month (every other week, up to 60 minutes live each): topic and slide outline, registration page, 2 reminder emails, running the tech live, the replay, and 2 clips per webinar",
    "1 follow-up newsletter",
  ],
  boundaries:
    "Ad spend, paid tools beyond the HighLevel sub-account, and your own CRM or brokerage systems are not included. You pay those directly. Anything outside this list gets a quote first.",
  close:
    "AI Done gets you set up and teaches you to run it. That's the deal. Want us to do the work for you? That's Operator Elite. Anything else, we quote it first. No surprises either way.",
  price: "$1,000",
  priceCaption: "a month, all-in.",
  terms:
    "No separate setup fee. $1,000 a month, all-in. The $500 a month AI Operator fee is not added on top. Apply, and we'll book a call.",
  cta: "Apply / book a call",
  ctaHelp: "We'll reply and book a call. There's no self-serve checkout for Operator Elite.",
  interest: "AI Done",
};

export const INCLUDED = [
  "Four 45-minute one-on-one training sessions",
  "Your AI assistant (Claude, Grok, or whatever you already use) set up and optimized, plus Grok and Claude workflows (including Claude Cowork and Claude Code where useful)",
  "A website build-out or optimization done together in working sessions, with training on doing it yourself with your AI. The system is yours.",
  "A HighLevel sub-account for social media posting",
  "Training on setting up and optimizing your Google Business Profile with your AI",
  "Training on AI-assisted video editing",
  "Training on researching social media content with your AI",
];

export const ONGOING = [
  "Ongoing maintenance",
  "Additional training",
  "Updates as the tools change",
  "Troubleshooting",
];

export const PROVIDE = [
  "Your domain or website access",
  "Your business details, social logins, and a computer for your AI assistant",
  "Time for the kickoff and the sessions",
];

/** Buildout card only. The partnership card keeps PROVIDE. */
export const BUILDOUT_PROVIDE = [
  ...PROVIDE,
  "Optional AI Operator ($500/month, month to month): monthly AI updates and extra training to keep you current, help learning more and troubleshooting issues, and done-for-you system updates so it always runs on the newest improvements.",
];

export const STEPS = {
  label: "How it works",
  title: "From checkout to a year, or to the end of the month.",
  intro:
    "We work with whatever AI you already use and optimize it. Then we build in Claude and Grok workflows to serve you and save you time.",
  items: [
    {
      when: "Today",
      title: "Choose a plan and check out",
      body: "The 12-month partnership is a $2,500 setup today, then AI Operator at $500 a month for 12 months starting next month. The 1-month buildout is $4,500 once. Stripe sends your receipt.",
    },
    {
      when: "Next business day",
      title: "Book your kickoff",
      body: "We reach out the next business day to book your kickoff.",
    },
    {
      when: "Month 1",
      title: "We build",
      body: "Consulting and the full systems buildout: your sessions, your AI setup, the website working sessions, and your HighLevel setup.",
    },
    {
      when: "Months 2 through 12",
      title: "AI Operator stays with the partnership",
      body: "On the 12-month partnership, AI Operator is $500 a month for 12 months, starting next month. It covers ongoing maintenance, additional training, updates, and troubleshooting. The 1-month buildout ends when the month ends.",
    },
    {
      when: "After the month",
      title: "Optional AI Operator",
      body: "Add AI Operator on the buildout checkout if you want it: $500/month starting next month. Month to month, cancel anytime. It covers ongoing maintenance, additional training, updates, and troubleshooting. If you leave it off, the buildout ends and nothing else is charged.",
    },
    {
      when: "After month 12",
      title: "The partnership ends",
      body: "The 12-month commitment is complete. Continue AI Operator month to month at $500 only if you choose to.",
    },
    {
      when: "By application",
      title: "Operator Elite",
      body: "Operator Elite is $1,000 a month, all-in. Apply, and we'll book a call. The $500 a month AI Operator fee is not added on top. There's no self-serve checkout for this tier.",
    },
  ],
};

export const AUDIENCE = {
  label: "Who it's for",
  title: "Business owners ready to put AI to work.",
  items: [
    {
      label: "Real estate",
      title: "Agents and teams who already close",
      body: "You close deals. You want your AI handling the work that eats your week, and a website and social presence you can run yourself.",
    },
    {
      label: "Lending",
      title: "Mortgage lenders and brokers",
      body: "Learn to use your AI for your website, your Google Business Profile, and your social content.",
    },
    {
      label: "Personal brands",
      title: "When your name is the product",
      body: "Speakers, coaches, and authors who want to research, edit video, and post with your AI.",
    },
  ],
};

export const VIDEOS = {
  label: "Watch",
  title: "Russ on who AI says is best.",
  items: [
    {
      id: "NP8GTmC4AKQ",
      title: "Who Does AI Say Is the Best Agent in Your Town?",
      caption: "The 5 Layers of AI.",
    },
    {
      id: "4NdYxezxLgw",
      title: "Why you keep getting stuck",
      caption: "AI for real estate agents, and the fix.",
    },
  ],
};

export const QUESTIONS = {
  label: "Questions",
  title: "What people are asking.",
};

export const faq = [
  {
    q: "What do I have at the end of month 1?",
    a: "Four 45-minute one-on-one training sessions, your AI assistant (Claude, Grok, or whatever you already use) set up and optimized, plus Grok and Claude workflows (including Claude Cowork and Claude Code where useful), your website built out or optimized together, a HighLevel sub-account for social media posting, and training on your Google Business Profile with your AI, AI-assisted video editing, and researching social content with your AI.",
  },
  {
    q: "Who owns the website?",
    a: "You do. The system we build with you is yours.",
  },
  {
    q: "What do I need to provide?",
    a: "Your domain or website access, your business details, social logins, and a computer for your AI assistant, and time for the kickoff and sessions.",
  },
  {
    q: "Who is it for?",
    a: "Real estate agents and teams, mortgage lenders and brokers, and personal brands who want to put your AI to work in their business.",
  },
  {
    q: "How do I pay for the 12-month partnership?",
    a: "You pay a $2,500 setup fee today. Then AI Operator at $500 a month for 12 months, starting next month. Monthly billing ends after those 12 payments. Nothing else is charged unless you choose to continue AI Operator month to month at $500. Checkout is Stripe.",
  },
  {
    q: "How do I pay for the 1-month buildout?",
    a: "One payment of $4,500 through Stripe. About 30 days of consulting and systems setup. You can add AI Operator at checkout: $500/month starting next month. Month to month, cancel anytime. If you leave it off, nothing renews.",
  },
  {
    q: "What happens after I pay?",
    a: "You get a Stripe receipt by email, and we reach out the next business day to book your kickoff.",
  },
  {
    q: "What happens after the month?",
    a: "If you added AI Operator, $500/month starts next month. Month to month, cancel anytime. If you left it off, the buildout ends and nothing else is charged.",
  },
  {
    q: "What happens after month 12?",
    a: "The 12-month partnership ends. Nothing else is charged unless you choose to continue AI Operator month to month at $500.",
  },
  {
    q: "What does the rest of the year include?",
    a: "After month 1, AI Operator on the 12-month partnership includes ongoing maintenance, additional training, updates, and troubleshooting.",
  },
  {
    q: "What is Operator Elite?",
    a: "Operator Elite is $1,000 a month, all-in, for clients who want us to do the work for them. It includes the AI Done buildout, the monthly group training, a monthly strategy call with Russ, and one production lane we run for you: Content (newsletter, a PREP record session, clips, and website updates) or Attraction (two webinars a month and a follow-up newsletter). You apply, and we book a call. There's no self-serve checkout. The $500 a month AI Operator fee is not added on top.",
  },
  {
    q: "How do I pay for Operator Elite?",
    a: "Operator Elite is $1,000 a month, all-in. The $500 a month AI Operator fee is not added on top. There is no Operator Elite checkout on this page. Use Apply / book a call, and we'll go over fit, timing, and how billing works.",
  },
  {
    q: "Can I switch from the 12-month partnership to Operator Elite?",
    a: "Ask on the call. We'll tell you what that looks like for your current plan before anything changes.",
  },
];

export const CLOSER = {
  label: "When you are ready",
  title: "Get AI done in your business.",
  primaryCta: "Start AI Done",
  secondaryCta: "Ask a question",
};

export const CHECKOUT_COPY = {
  partnership: {
    description: "AI Done Partnership setup fee",
    submit: "$2,500 setup today, then $497/month for 12 months starting next month.",
  },
  buildout: {
    submit:
      "One payment for AI Done: 1-Month Buildout. We'll reach out the next business day to book your kickoff.",
    trackSubmit:
      "One payment of $4,500 today. AI Done Track is $497/month starting next month. Month to month, cancel anytime.",
  },
};

export const THANK_YOU = {
  title: "You're in.",
  partnership:
    "Your setup is paid. AI Operator billing of $497 starts next month and runs for 12 months. We'll reach out the next business day to book your kickoff.",
  founder:
    "You're in at the founder rate. Your $1,000 setup is paid. Monthly billing of $497 starts next month and runs for 12 months, then it ends.",
  buildout: "Your 1-month buildout is paid. We'll reach out the next business day to book your kickoff.",
  buildoutTrack:
    "Your 1-month buildout is paid. AI Operator is $497/month starting next month. Month to month, cancel anytime. We'll reach out the next business day to book your kickoff.",
  next: "We reach out the next business day to book your kickoff.",
};

export const NOTICES = {
  cancelled: "Checkout was cancelled. Nothing was charged. Start again when you're ready.",
  unavailable: "Checkout isn't open right now. Use the contact form and we'll send you a payment link.",
};
