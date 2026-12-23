import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import type Stripe from "stripe";
import {
  AI_DONE_CC,
  AI_DONE_INTERNAL_TO,
  AI_DONE_KICKOFF_URL,
  AI_DONE_REPLY_TO,
  alertIdempotencyKey,
  formatScheduleStart,
  notifyAiDonePurchaseSafely,
  renderBuyerWelcomeEmail,
  renderInternalAlertEmail,
  welcomeIdempotencyKey,
  type AiDonePurchaseDetails,
} from "./ai-done-mail.ts";
import { DEFAULT_CONTACT_FROM, RESEND_EMAILS_URL } from "./contact-mail.ts";

import { setupThen12BillingStart } from "./ai-done-partnership.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const KEY = "re_test_fixture";
const RECEIPT = "https://pay.stripe.com/receipts/test_grace";
const SETUP_UNIX = 1_798_000_000; // 2026-12-23-ish, schedule start is one month later
const PAID_AT = Math.floor(Date.now() / 1000);

type Call = {
  url: string;
  method: string;
  authorization: string | null;
  idempotency: string | null;
  body: Record<string, unknown>;
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function fakeFetch(response: Response | Error | ((call: Call) => Response | Error)) {
  const calls: Call[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const headers = new Headers(init?.headers);
    const call: Call = {
      url: String(input),
      method: String(init?.method),
      authorization: headers.get("authorization"),
      idempotency: headers.get("idempotency-key"),
      body: JSON.parse(String(init?.body)) as Record<string, unknown>,
    };
    calls.push(call);
    const next = typeof response === "function" ? response(call) : response;
    if (next instanceof Error) throw next;
    return next.clone();
  };
  return { calls, fetchImpl };
}

function details(overrides: Partial<AiDonePurchaseDetails> = {}): AiDonePurchaseDetails {
  return {
    sessionId: "cs_test_grace",
    kind: "partnership",
    buyerName: "Grace Simon",
    buyerEmail: "grace@example.com",
    buyerPhone: "(248) 555-0142",
    amountPaid: "$2,500.00",
    promoCode: "",
    receiptUrl: RECEIPT,
    scheduleStart: formatScheduleStart(setupThen12BillingStart(SETUP_UNIX)),
    ...overrides,
  };
}

function partnershipSession(overrides: Record<string, unknown> = {}): Stripe.Checkout.Session {
  return {
    id: "cs_test_partnership",
    object: "checkout.session",
    mode: "payment",
    payment_status: "paid",
    amount_total: 250000,
    currency: "usd",
    created: PAID_AT,
    customer: "cus_grace",
    customer_email: null,
    customer_details: {
      email: "grace@example.com",
      name: "Grace Simon",
      phone: "(248) 555-0142",
    },
    metadata: {
      offer: "ai_done_setup_12",
      plan: "standard",
      billing_model: "setup_then_12",
    },
    payment_intent: {
      id: "pi_partnership",
      object: "payment_intent",
      created: PAID_AT,
      metadata: {
        offer: "ai_done_setup_12",
        plan: "standard",
        billing_model: "setup_then_12",
      },
      payment_method: {
        id: "pm_card",
        object: "payment_method",
        type: "card",
        customer: "cus_grace",
      },
      latest_charge: {
        id: "ch_partnership",
        object: "charge",
        created: PAID_AT,
        receipt_url: RECEIPT,
      },
    },
    invoice: null,
    discounts: [],
    allow_promotion_codes: true,
    ...overrides,
  } as unknown as Stripe.Checkout.Session;
}

function buildoutSession(overrides: Record<string, unknown> = {}): Stripe.Checkout.Session {
  return {
    id: "cs_test_buildout",
    object: "checkout.session",
    mode: "payment",
    payment_status: "paid",
    amount_total: 450000,
    currency: "usd",
    created: PAID_AT,
    customer: "cus_grace",
    customer_details: {
      email: "grace@example.com",
      name: "Grace Simon",
      phone: null,
    },
    metadata: { program: "ai_done_buildout" },
    payment_intent: {
      id: "pi_buildout",
      object: "payment_intent",
      created: PAID_AT,
      metadata: { program: "ai_done_buildout" },
      latest_charge: {
        id: "ch_buildout",
        object: "charge",
        created: PAID_AT,
        receipt_url: RECEIPT,
      },
    },
    invoice: "in_buildout",
    discounts: [],
    allow_promotion_codes: false,
    ...overrides,
  } as unknown as Stripe.Checkout.Session;
}

function mailStripe(session: Stripe.Checkout.Session, extras?: { promo?: string; receipt?: string | null }) {
  const created: unknown[] = [];
  const stripe = {
    checkout: {
      sessions: {
        retrieve: async () => session,
      },
    },
    paymentIntents: {
      retrieve: async () => session.payment_intent,
    },
    charges: {
      retrieve: async () => ({
        id: "ch_loaded",
        receipt_url: extras?.receipt === undefined ? RECEIPT : extras.receipt,
      }),
    },
    invoices: {
      retrieve: async () => ({
        id: "in_buildout",
        payments: {
          data: [
            {
              payment: {
                payment_intent: {
                  id: "pi_invoice",
                  latest_charge: { receipt_url: extras?.receipt === undefined ? RECEIPT : extras.receipt },
                },
              },
            },
          ],
        },
      }),
    },
    promotionCodes: {
      retrieve: async () => ({ id: "promo_1", code: extras?.promo || "LARRYSDISCOUNT" }),
    },
    subscriptions: {
      retrieve: async () => ({
        id: "sub_legacy",
        metadata: { offer: "ai_done_12mo" },
        schedule: null,
      }),
      list: async () => ({ data: [], has_more: false }),
    },
    subscriptionSchedules: {
      list: async () => ({ data: [], has_more: false }),
      retrieve: async () => ({
        id: "sub_sched",
        end_behavior: "cancel",
        phases: [{ start_date: PAID_AT, items: [{ price: "price_1Ubn9NKFIl1mC1gN2MjMJYND" }], duration: { interval: "month", interval_count: 12 } }],
      }),
      create: async (params: unknown, opts: unknown) => {
        created.push({ params, opts });
        return {
          id: "sub_sched_created",
          end_behavior: "cancel",
          phases: [{ start_date: setupThen12BillingStart(PAID_AT) }],
        };
      },
      update: async () => ({ id: "sub_sched" }),
    },
    paymentMethods: {
      retrieve: async () => ({ id: "pm_card", type: "card", customer: "cus_grace" }),
      attach: async () => ({ id: "pm_card" }),
    },
    customers: {
      update: async () => ({ id: "cus_grace" }),
    },
  };
  return { stripe: stripe as unknown as Stripe, created };
}

function env() {
  return { RESEND_API_KEY: KEY };
}

const banned = [
  "—",
  "$1,500",
  "unlock",
  "elevate",
  "supercharge",
  "seamless",
  "leverage",
  "journey",
];

function assertVoice(text: string) {
  for (const word of banned) {
    assert.equal(text.toLowerCase().includes(word.toLowerCase()), false, word);
  }
  assert.equal(/\bnot\b.*,/.test(text), false);
  assert.equal(text.includes("Russ"), true);
}

test("partnership welcome copy confirms the amount, the $497 start, receipt, kickoff, and Brett", () => {
  const rendered = renderBuyerWelcomeEmail(details());
  assert.equal(rendered.subject, "Payment received for AI Done");
  assert.equal(rendered.text.startsWith("Hi Grace,"), true);
  assert.equal(rendered.text.includes("Your payment of $2,500.00 went through."), true);
  assert.equal(rendered.text.includes("The $497/month starts one month out for 12 months."), true);
  assert.equal(rendered.text.includes(RECEIPT), true);
  assert.equal(rendered.text.includes(AI_DONE_KICKOFF_URL), true);
  assert.equal(rendered.text.includes("Brett K. Moore at brett@brettkmoore.com"), true);
  assert.equal(rendered.text.trim().endsWith("Russ"), true);
  assert.equal(rendered.html.includes(RECEIPT), true);
  assertVoice(rendered.text);
});

test("buildout welcome copy stays one-time and does not mention $497", () => {
  const rendered = renderBuyerWelcomeEmail(
    details({
      kind: "buildout",
      amountPaid: "$4,500.00",
      scheduleStart: "",
    }),
  );
  assert.equal(rendered.text.includes("Your payment of $4,500.00 went through."), true);
  assert.equal(rendered.text.includes("1-month buildout"), true);
  assert.equal(rendered.text.includes("This is one payment for the 1-month buildout."), true);
  assert.equal(rendered.text.includes("$497"), false);
  assert.equal(rendered.text.includes("12 months"), false);
  assertVoice(rendered.text);
});

test("welcome copy still reads cleanly when the receipt URL is missing", () => {
  const rendered = renderBuyerWelcomeEmail(details({ receiptUrl: "" }));
  assert.equal(rendered.text.includes("Your Stripe receipt is not ready yet."), true);
  assert.equal(rendered.text.includes("https://pay.stripe.com"), false);
  assertVoice(rendered.text);
});

test("internal alert includes buyer, plan, amount, promo, schedule start, and receipt", () => {
  const rendered = renderInternalAlertEmail(details({ promoCode: "LARRYSDISCOUNT" }));
  assert.equal(rendered.subject, "New AI Done signup: Grace Simon");
  assert.equal(rendered.text.includes("Name: Grace Simon"), true);
  assert.equal(rendered.text.includes("Email: grace@example.com"), true);
  assert.equal(rendered.text.includes("Phone: (248) 555-0142"), true);
  assert.equal(rendered.text.includes("Plan: AI Done 12-month partnership"), true);
  assert.equal(rendered.text.includes("Amount paid: $2,500.00"), true);
  assert.equal(rendered.text.includes("Promo code: LARRYSDISCOUNT"), true);
  assert.equal(rendered.text.includes("Subscription schedule start:"), true);
  assert.equal(rendered.text.includes(RECEIPT), true);
  assert.equal(rendered.text.includes("$1,500"), false);
});

test("paid partnership checkout sends buyer welcome and internal alert through Resend", async () => {
  const session = partnershipSession();
  const { stripe } = mailStripe(session);
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_1" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });

  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, RESEND_EMAILS_URL);
  assert.equal(calls[0].authorization, `Bearer ${KEY}`);
  assert.equal(calls[0].idempotency, welcomeIdempotencyKey(session.id));
  assert.equal(calls[0].body.from, DEFAULT_CONTACT_FROM);
  assert.deepEqual(calls[0].body.to, ["grace@example.com"]);
  assert.deepEqual(calls[0].body.cc, [AI_DONE_CC]);
  assert.equal(calls[0].body.reply_to, AI_DONE_REPLY_TO);
  assert.equal(String(calls[0].body.text).includes("$2,500.00"), true);
  assert.equal(String(calls[0].body.text).includes("$497/month starts one month out for 12 months"), true);
  assert.equal(String(calls[0].body.text).includes(RECEIPT), true);
  assert.equal(JSON.stringify(calls[0].body).includes(KEY), false);

  assert.equal(calls[1].idempotency, alertIdempotencyKey(session.id));
  assert.deepEqual(calls[1].body.to, [...AI_DONE_INTERNAL_TO]);
  assert.equal(String(calls[1].body.text).includes("Promo code: none"), true);
  assert.equal(String(calls[1].body.text).includes("Phone: (248) 555-0142"), true);
});

test("paid partnership with a promo code and no receipt still sends both emails", async () => {
  const session = partnershipSession({
    amount_total: 200300,
    discounts: [{ coupon: null, promotion_code: "promo_larry" }],
    payment_intent: {
      id: "pi_partnership",
      created: PAID_AT,
      metadata: { billing_model: "setup_then_12", plan: "standard", offer: "ai_done_setup_12" },
      payment_method: { id: "pm_card", type: "card", customer: "cus_grace" },
      latest_charge: { id: "ch_partnership", created: PAID_AT, receipt_url: null },
    },
  });
  const { stripe } = mailStripe(session, { promo: "LARRYSDISCOUNT", receipt: null });
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_2" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });

  assert.equal(calls.length, 2);
  assert.equal(String(calls[0].body.text).includes("$2,003.00"), true);
  assert.equal(String(calls[0].body.text).includes("Your Stripe receipt is not ready yet."), true);
  assert.equal(String(calls[1].body.text).includes("Promo code: LARRYSDISCOUNT"), true);
  assert.equal(String(calls[1].body.text).includes("Stripe receipt: not available yet"), true);
});

test("paid buildout checkout sends one-time welcome copy and an internal alert", async () => {
  const session = buildoutSession();
  const { stripe } = mailStripe(session);
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_3" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });

  assert.equal(calls.length, 2);
  assert.equal(String(calls[0].body.text).includes("$4,500.00"), true);
  assert.equal(String(calls[0].body.text).includes("$497"), false);
  assert.equal(String(calls[1].body.text).includes("Plan: AI Done 1-month buildout"), true);
  assert.equal(String(calls[1].body.text).includes("Phone: not collected"), true);
  assert.equal(String(calls[1].body.text).includes("Subscription schedule start:"), false);
});

test("unpaid checkout.session.completed does not send email", async () => {
  const session = partnershipSession({ payment_status: "unpaid" });
  const { stripe } = mailStripe(session);
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_skip" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });
  assert.equal(calls.length, 0);
});

test("a paid async session uses the same mail path as checkout.session.completed", async () => {
  const session = partnershipSession({ id: "cs_test_async" });
  const { stripe } = mailStripe(session);
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_async" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].idempotency, welcomeIdempotencyKey("cs_test_async"));
  assert.equal(calls[1].idempotency, alertIdempotencyKey("cs_test_async"));
});

test("Resend failure is swallowed so the caller can still finish", async () => {
  const session = partnershipSession({ id: "cs_test_resend_down" });
  const { stripe } = mailStripe(session);
  const { fetchImpl } = fakeFetch(new Error("resend down"));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });
});

test("missing Resend key is swallowed", async () => {
  const session = partnershipSession({ id: "cs_test_no_key" });
  const { stripe } = mailStripe(session);
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_no_key" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: {}, fetchImpl });
  assert.equal(calls.length, 0);
});

test("repeat sends reuse the checkout session idempotency keys", async () => {
  const session = partnershipSession({ id: "cs_test_retry" });
  const { stripe } = mailStripe(session);
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_retry" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });
  assert.equal(calls.length, 4);
  assert.equal(calls[0].idempotency, "ai-done-welcome/cs_test_retry");
  assert.equal(calls[1].idempotency, "ai-done-alert/cs_test_retry");
  assert.equal(calls[2].idempotency, calls[0].idempotency);
  assert.equal(calls[3].idempotency, calls[1].idempotency);
});

test("receipt lookup failure still sends mail without a receipt URL", async () => {
  const session = partnershipSession({
    payment_intent: "pi_missing",
    invoice: null,
  });
  const { stripe } = mailStripe(session);
  stripe.paymentIntents.retrieve = async () => {
    throw new Error("stripe timeout");
  };
  const { calls, fetchImpl } = fakeFetch(json({ id: "email_receipt_miss" }));
  await notifyAiDonePurchaseSafely(stripe, session, { env: env(), fetchImpl });
  assert.equal(calls.length, 2);
  assert.equal(String(calls[0].body.text).includes("Your Stripe receipt is not ready yet."), true);
});

test("AI Done checkout does not set receipt_email because the buyer types email on Stripe", () => {
  const checkout = read("../app/api/bkb-checkout/route.ts");
  const founder = read("./ai-done-founder.ts");
  const webhook = read("./ai-done-webhook.ts");
  assert.equal(checkout.includes("receipt_email"), false);
  assert.equal(checkout.includes("customer_email"), false);
  assert.equal(founder.includes("receipt_email"), false);
  assert.equal(webhook.includes("notifyAiDonePurchaseSafely"), true);
  assert.equal(webhook.includes("checkout.session.async_payment_succeeded"), true);
  assert.equal(webhook.includes("setupThen12IdempotencyKey"), true);
  assert.equal(webhook.includes("buildoutTrackIdempotencyKey"), true);
  assert.ok(webhook.indexOf("handleCheckoutCompleted(stripe, session)") < webhook.indexOf("notifyAiDonePurchaseSafely(stripe, session)"));
  assert.equal(webhook.includes("await notifyAiDonePurchaseSafely(stripe, session)"), true);
  const mail = read("./ai-done-mail.ts");
  assert.equal(mail.includes("Idempotency-Key"), true);
  assert.equal(mail.includes("$1,500"), false);
  assert.equal(mail.includes("—"), false);
});
