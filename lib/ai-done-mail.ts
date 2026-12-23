/**
 * Post-payment email for AI Done checkouts.
 *
 * The Stripe webhook calls this after checkout.session.completed and
 * checkout.session.async_payment_succeeded. Sends stay off the schedule path:
 * a missing Resend key, a Resend outage, or a receipt lookup miss is logged
 * and swallowed so Subscription Schedule creation still finishes.
 *
 * Buyer mail goes to the Checkout Session email, from the same Resend sender
 * the contact form uses, with Reply-To russ@russlaggan.com and CC Brett.
 * Internal mail goes to Russ and Brett.
 */

import type Stripe from "stripe";

const LEGACY_BILLING_MODEL = "setup_then_12";
const BILLING_MODEL = "setup_then_6";
const LEGACY_SETUP_OFFER = "ai_done_setup_12";
const PARTNERSHIP_OFFER = "ai_done_12mo";
const SETUP_OFFER = "ai_done_setup_6";
const SETUP_PLAN_FOUNDER = "founder";
const TRACK_ADDON = "track";

export const AI_DONE_REPLY_TO = "russ@russlaggan.com";
export const AI_DONE_CC = "brett@brettkmoore.com";
export const AI_DONE_INTERNAL_TO = ["russ@russlaggan.com", "brett@brettkmoore.com"] as const;
export const AI_DONE_KICKOFF_URL = "https://calendar.app.google/NYHRzBiwuCnPcZHL7";
export const AI_DONE_WELCOME_IDEMPOTENCY_PREFIX = "ai-done-welcome/";
export const AI_DONE_ALERT_IDEMPOTENCY_PREFIX = "ai-done-alert/";

const MAX_FROM = 320;
const MAX_EMAIL = 254;
const MONTHLY_AMOUNT = "$497";
const RESEND_EMAILS_URL = "https://api.resend.com/emails";
/** Same verified Resend sender the contact form uses. */
const DEFAULT_FROM = "Russ Laggan <russ@send.russlaggan.com>";

function usableEmail(value: string): boolean {
  if (!value || value.length > MAX_EMAIL) return false;
  if (/[\s\u0000-\u001F\u007F<>]/.test(value)) return false;
  const at = value.indexOf("@");
  return at > 0 && at === value.lastIndexOf("@") && at < value.length - 1;
}

export type AiDoneMailKind = "partnership" | "founder" | "buildout" | "buildout-track";

export type AiDoneMailEnv = {
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
};

export type AiDonePurchaseDetails = {
  sessionId: string;
  kind: AiDoneMailKind;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  amountPaid: string;
  promoCode: string;
  receiptUrl: string;
  scheduleStart: string;
};

export type RenderedEmail = {
  subject: string;
  text: string;
  html: string;
};

type StripeMailClient = {
  checkout: {
    sessions: {
      retrieve: (
        id: string,
        params?: Stripe.Checkout.SessionRetrieveParams,
      ) => Promise<Stripe.Checkout.Session>;
    };
  };
  paymentIntents: {
    retrieve: (
      id: string,
      params?: Stripe.PaymentIntentRetrieveParams,
    ) => Promise<Stripe.PaymentIntent>;
  };
  charges: {
    retrieve: (id: string) => Promise<Stripe.Charge>;
  };
  invoices: {
    retrieve: (id: string, params?: Stripe.InvoiceRetrieveParams) => Promise<Stripe.Invoice>;
  };
  promotionCodes: {
    retrieve: (id: string) => Promise<Stripe.PromotionCode>;
  };
};

export function aiDoneMailEnvFromProcess(): AiDoneMailEnv {
  return {
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
  };
}

export function welcomeIdempotencyKey(sessionId: string): string {
  return `${AI_DONE_WELCOME_IDEMPOTENCY_PREFIX}${sessionId}`;
}

export function alertIdempotencyKey(sessionId: string): string {
  return `${AI_DONE_ALERT_IDEMPOTENCY_PREFIX}${sessionId}`;
}

function paymentIntentMetadata(
  paymentIntent: Stripe.Checkout.Session["payment_intent"],
): Stripe.Metadata | null {
  if (!paymentIntent || typeof paymentIntent === "string") return null;
  return paymentIntent.metadata ?? null;
}

function billingModelOf(session: Stripe.Checkout.Session): string | null {
  if (session.metadata?.billing_model) return session.metadata.billing_model;
  return paymentIntentMetadata(session.payment_intent)?.billing_model ?? null;
}

function isKnownSetupBillingModel(model: string | null): boolean {
  return model === BILLING_MODEL || model === LEGACY_BILLING_MODEL;
}

function isPartnershipCheckout(session: Stripe.Checkout.Session): boolean {
  return session.mode === "subscription" && session.metadata?.offer === PARTNERSHIP_OFFER;
}

/** Same calendar-month start the partnership schedule uses. Stripe bills in UTC. */
function setupThen12BillingStart(setupUnix: number): number {
  const date = new Date(setupUnix * 1000);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  const targetIndex = month + 1;
  const targetYear = year + Math.floor(targetIndex / 12);
  const targetMonth = ((targetIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const targetDay = Math.min(day, lastDay);
  return Math.floor(Date.UTC(targetYear, targetMonth, targetDay, hours, minutes, seconds) / 1000);
}

function sessionPlan(session: Stripe.Checkout.Session): string | null {
  return session.metadata?.plan || paymentIntentMetadata(session.payment_intent)?.plan || null;
}

function sessionOffer(session: Stripe.Checkout.Session): string | null {
  return session.metadata?.offer || paymentIntentMetadata(session.payment_intent)?.offer || null;
}

function sessionProgram(session: Stripe.Checkout.Session): string | null {
  return session.metadata?.program || paymentIntentMetadata(session.payment_intent)?.program || null;
}

function sessionAddon(session: Stripe.Checkout.Session): string | null {
  return session.metadata?.addon || paymentIntentMetadata(session.payment_intent)?.addon || null;
}

/** Paid AI Done partnership, founder, buildout, or buildout-with-track. Other checkouts stay untouched. */
export function aiDonePurchaseKind(session: Stripe.Checkout.Session): AiDoneMailKind | null {
  if (sessionProgram(session) === "ai_done_buildout") {
    return sessionAddon(session) === TRACK_ADDON ? "buildout-track" : "buildout";
  }
  if (sessionPlan(session) === SETUP_PLAN_FOUNDER && sessionOffer(session) === LEGACY_SETUP_OFFER) {
    return "founder";
  }
  if (sessionPlan(session) === SETUP_PLAN_FOUNDER && isKnownSetupBillingModel(billingModelOf(session))) {
    return "founder";
  }
  if (isKnownSetupBillingModel(billingModelOf(session))) return "partnership";
  if (sessionOffer(session) === LEGACY_SETUP_OFFER || sessionOffer(session) === SETUP_OFFER) {
    return "partnership";
  }
  if (isPartnershipCheckout(session) || sessionOffer(session) === PARTNERSHIP_OFFER) {
    return "partnership";
  }
  return null;
}

export function isPaidAiDoneCheckout(session: Stripe.Checkout.Session): boolean {
  return session.payment_status === "paid" && aiDonePurchaseKind(session) !== null;
}

export function formatUsdAmount(amountTotal: number | null | undefined, currency: string | null | undefined): string {
  if (typeof amountTotal !== "number" || !Number.isFinite(amountTotal)) return "amount unavailable";
  const code = (currency || "usd").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: code }).format(amountTotal / 100);
  } catch {
    return `${(amountTotal / 100).toFixed(2)} ${code}`;
  }
}

export function formatScheduleStart(unixSeconds: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(unixSeconds * 1000));
}

function planLabel(kind: AiDoneMailKind): string {
  if (kind === "founder") return "AI Done 12-month partnership (founder rate)";
  if (kind === "partnership") return "AI Done 12-month partnership";
  if (kind === "buildout-track") return "AI Done 1-month buildout with AI Operator";
  return "AI Done 1-month buildout";
}

function greeting(name: string): string {
  const first = name.trim().split(/\s+/)[0] || "";
  return first ? `Hi ${first},` : "Hi,";
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function textToHtml(text: string): string {
  const escaped = escapeHtml(text).replace(
    /(https:\/\/[^\s<]+)/g,
    '<a href="$1">$1</a>',
  );
  return [
    "<!DOCTYPE html>",
    '<html lang="en"><body style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#18181b;">',
    `<p style="white-space:pre-wrap;">${escaped}</p>`,
    "</body></html>",
  ].join("");
}

function receiptLine(receiptUrl: string): string {
  if (receiptUrl) return `Your Stripe receipt:\n${receiptUrl}`;
  return "Your Stripe receipt is not ready yet. Reply to this email if you need a copy.";
}

function billingParagraph(kind: AiDoneMailKind): string {
  if (kind === "partnership" || kind === "founder") {
    return `The ${MONTHLY_AMOUNT}/month starts one month out for 12 months. After those 12 payments, monthly billing ends.`;
  }
  if (kind === "buildout-track") {
    return `AI Operator is ${MONTHLY_AMOUNT}/month starting next month. Month to month. Cancel anytime.`;
  }
  return "This is one payment for the 1-month buildout.";
}

function confirmParagraph(kind: AiDoneMailKind, amountPaid: string): string {
  if (kind === "founder") {
    return `Your payment of ${amountPaid} went through. You are in for the AI Done 12-month partnership at the founder rate.`;
  }
  if (kind === "partnership") {
    return `Your payment of ${amountPaid} went through. You are in for the AI Done 12-month partnership.`;
  }
  if (kind === "buildout-track") {
    return `Your payment of ${amountPaid} went through. You are in for the AI Done 1-month buildout with AI Operator.`;
  }
  return `Your payment of ${amountPaid} went through. You are in for the AI Done 1-month buildout.`;
}

export function renderBuyerWelcomeEmail(details: AiDonePurchaseDetails): RenderedEmail {
  const subject = "Payment received for AI Done";
  const text = [
    greeting(details.buyerName),
    "",
    confirmParagraph(details.kind, details.amountPaid),
    "",
    billingParagraph(details.kind),
    "",
    receiptLine(details.receiptUrl),
    "",
    "Book your 45-minute kickoff here:",
    AI_DONE_KICKOFF_URL,
    "",
    `If you have questions, write Brett K. Moore at ${AI_DONE_CC}.`,
    "",
    "Russ",
  ].join("\n");
  return { subject, text, html: textToHtml(text) };
}

export function renderInternalAlertEmail(details: AiDonePurchaseDetails): RenderedEmail {
  const who = details.buyerName || details.buyerEmail || "a buyer";
  const subject = `New AI Done signup: ${who}`;
  const lines = [
    "A new AI Done checkout was paid.",
    "",
    `Name: ${details.buyerName || "not collected"}`,
    `Email: ${details.buyerEmail || "not collected"}`,
    `Phone: ${details.buyerPhone || "not collected"}`,
    `Plan: ${planLabel(details.kind)}`,
    `Amount paid: ${details.amountPaid}`,
    `Promo code: ${details.promoCode || "none"}`,
  ];
  if (details.kind === "partnership" || details.kind === "founder" || details.kind === "buildout-track") {
    lines.push(`Subscription schedule start: ${details.scheduleStart || "not available yet"}`);
  }
  lines.push(`Stripe receipt: ${details.receiptUrl || "not available yet"}`);
  const text = lines.join("\n");
  return { subject, text, html: textToHtml(text) };
}

function mailFrom(raw: string | undefined): string | null {
  const value = raw?.trim() ?? "";
  if (!value) return DEFAULT_FROM;
  if (value.length > MAX_FROM) return null;
  if (/[\u0000-\u001F\u007F]/.test(value) || !value.includes("@")) return null;
  return value;
}

function chargeReceiptUrl(charge: Stripe.Charge | string | null | undefined): string {
  if (!charge || typeof charge === "string") return "";
  return typeof charge.receipt_url === "string" ? charge.receipt_url : "";
}

async function receiptFromChargeId(stripe: StripeMailClient, chargeId: string): Promise<string> {
  const charge = await stripe.charges.retrieve(chargeId);
  return typeof charge.receipt_url === "string" ? charge.receipt_url : "";
}

async function receiptFromPaymentIntent(
  stripe: StripeMailClient,
  paymentIntent: string | Stripe.PaymentIntent | null | undefined,
): Promise<string> {
  if (!paymentIntent) return "";
  const loaded =
    typeof paymentIntent === "string"
      ? await stripe.paymentIntents.retrieve(paymentIntent, { expand: ["latest_charge"] })
      : paymentIntent.latest_charge
        ? paymentIntent
        : await stripe.paymentIntents.retrieve(paymentIntent.id, { expand: ["latest_charge"] });
  const latest = loaded.latest_charge;
  const direct = chargeReceiptUrl(latest);
  if (direct) return direct;
  if (typeof latest === "string" && latest) return receiptFromChargeId(stripe, latest);
  return "";
}

async function receiptFromInvoice(
  stripe: StripeMailClient,
  invoice: string | Stripe.Invoice | null | undefined,
): Promise<string> {
  if (!invoice) return "";
  const loaded =
    typeof invoice === "string"
      ? await stripe.invoices.retrieve(invoice, { expand: ["payments.data.payment.charge", "payments.data.payment.payment_intent"] })
      : invoice;
  const payments = loaded.payments?.data ?? [];
  for (const payment of payments) {
    const charge = payment.payment?.charge;
    const fromCharge = chargeReceiptUrl(charge);
    if (fromCharge) return fromCharge;
    if (typeof charge === "string" && charge) {
      const url = await receiptFromChargeId(stripe, charge);
      if (url) return url;
    }
    const fromIntent = await receiptFromPaymentIntent(stripe, payment.payment?.payment_intent);
    if (fromIntent) return fromIntent;
  }
  return "";
}

/** Charge receipt_url from the PaymentIntent, then from the invoice payment. Empty when Stripe has not filled it yet. */
export async function lookupReceiptUrl(
  stripe: StripeMailClient,
  session: Stripe.Checkout.Session,
): Promise<string> {
  try {
    const fromIntent = await receiptFromPaymentIntent(stripe, session.payment_intent);
    if (fromIntent) return fromIntent;
  } catch (error) {
    console.error(
      "AI Done receipt lookup from payment intent failed",
      error instanceof Error ? error.message : "error",
    );
  }
  try {
    return await receiptFromInvoice(stripe, session.invoice);
  } catch (error) {
    console.error(
      "AI Done receipt lookup from invoice failed",
      error instanceof Error ? error.message : "error",
    );
    return "";
  }
}

async function promoCodeFromSession(
  stripe: StripeMailClient,
  session: Stripe.Checkout.Session,
): Promise<string> {
  const discounts = session.discounts ?? [];
  for (const discount of discounts) {
    const promo = discount.promotion_code;
    if (!promo) continue;
    if (typeof promo !== "string") {
      if (promo.code) return promo.code;
      continue;
    }
    try {
      const loaded = await stripe.promotionCodes.retrieve(promo);
      if (loaded.code) return loaded.code;
    } catch (error) {
      console.error(
        "AI Done promo code lookup failed",
        error instanceof Error ? error.message : "error",
      );
    }
  }
  return "";
}

async function paidUnixForSession(
  stripe: StripeMailClient,
  session: Stripe.Checkout.Session,
): Promise<number> {
  const paymentIntent = session.payment_intent;
  if (paymentIntent && typeof paymentIntent !== "string") {
    const charge = paymentIntent.latest_charge;
    if (charge && typeof charge !== "string" && charge.created) return charge.created;
    if (paymentIntent.created) return paymentIntent.created;
  }
  if (typeof paymentIntent === "string" && paymentIntent) {
    try {
      const loaded = await stripe.paymentIntents.retrieve(paymentIntent, { expand: ["latest_charge"] });
      const charge = loaded.latest_charge;
      if (charge && typeof charge !== "string" && charge.created) return charge.created;
      if (loaded.created) return loaded.created;
    } catch {
      // Fall through to the session timestamp.
    }
  }
  return session.created;
}

function buyerEmailOf(session: Stripe.Checkout.Session): string {
  const fromDetails = session.customer_details?.email?.trim() || "";
  if (usableEmail(fromDetails)) return fromDetails;
  const fromSession = session.customer_email?.trim() || "";
  return usableEmail(fromSession) ? fromSession : "";
}

async function loadSessionForMail(
  stripe: StripeMailClient,
  session: Stripe.Checkout.Session,
): Promise<Stripe.Checkout.Session> {
  const needsReload =
    !session.customer_details?.email ||
    typeof session.payment_intent === "string" ||
    (session.discounts == null && session.allow_promotion_codes);
  if (!needsReload) return session;
  try {
    return await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["payment_intent.latest_charge", "invoice", "discounts.promotion_code"],
    });
  } catch (error) {
    console.error(
      "AI Done checkout session reload for email failed",
      error instanceof Error ? error.message : "error",
    );
    return session;
  }
}

export async function collectPurchaseDetails(
  stripe: StripeMailClient,
  session: Stripe.Checkout.Session,
): Promise<AiDonePurchaseDetails | null> {
  const loaded = await loadSessionForMail(stripe, session);
  const kind = aiDonePurchaseKind(loaded) ?? aiDonePurchaseKind(session);
  if (!kind) return null;
  const paidUnix = await paidUnixForSession(stripe, loaded);
  const scheduleNeeded = kind === "partnership" || kind === "founder" || kind === "buildout-track";
  return {
    sessionId: loaded.id || session.id,
    kind,
    buyerName: loaded.customer_details?.name?.trim() || "",
    buyerEmail: buyerEmailOf(loaded) || buyerEmailOf(session),
    buyerPhone: loaded.customer_details?.phone?.trim() || "",
    amountPaid: formatUsdAmount(loaded.amount_total ?? session.amount_total, loaded.currency ?? session.currency),
    promoCode: await promoCodeFromSession(stripe, loaded),
    receiptUrl: await lookupReceiptUrl(stripe, loaded),
    scheduleStart: scheduleNeeded ? formatScheduleStart(setupThen12BillingStart(paidUnix)) : "",
  };
}

type SendResult = { ok: true } | { ok: false };

async function sendResendEmail(input: {
  env: AiDoneMailEnv;
  fetchImpl: typeof fetch;
  idempotencyKey: string;
  payload: Record<string, unknown>;
}): Promise<SendResult> {
  const apiKey = input.env.RESEND_API_KEY?.trim() || "";
  const from = mailFrom(input.env.EMAIL_FROM);
  if (!apiKey || !from) {
    console.error("AI Done email skipped: mailbox is not connected");
    return { ok: false };
  }
  let response: Response;
  try {
    response = await input.fetchImpl(RESEND_EMAILS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": input.idempotencyKey,
      },
      body: JSON.stringify({ from, ...input.payload }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    console.error("AI Done email failed", { status: 0, key: input.idempotencyKey });
    return { ok: false };
  }

  if (response.status === 409) {
    await response.body?.cancel().catch(() => undefined);
    console.error("AI Done email idempotency conflict", { status: 409, key: input.idempotencyKey });
    return { ok: true };
  }

  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    console.error("AI Done email failed", { status: response.status, key: input.idempotencyKey });
    return { ok: false };
  }

  const data = (await response.json().catch(() => null)) as { id?: unknown } | null;
  if (!data || typeof data.id !== "string" || !data.id) {
    console.error("AI Done email failed", { status: response.status, key: input.idempotencyKey });
    return { ok: false };
  }
  return { ok: true };
}

export async function sendAiDonePurchaseEmails(
  stripe: StripeMailClient,
  session: Stripe.Checkout.Session,
  options?: { env?: AiDoneMailEnv; fetchImpl?: typeof fetch },
): Promise<void> {
  if (session.payment_status !== "paid") return;
  const details = await collectPurchaseDetails(stripe, session);
  if (!details) return;

  const env = options?.env ?? aiDoneMailEnvFromProcess();
  const fetchImpl = options?.fetchImpl ?? fetch;
  const welcome = renderBuyerWelcomeEmail(details);
  const alert = renderInternalAlertEmail(details);

  if (details.buyerEmail) {
    await sendResendEmail({
      env,
      fetchImpl,
      idempotencyKey: welcomeIdempotencyKey(details.sessionId),
      payload: {
        to: [details.buyerEmail],
        cc: [AI_DONE_CC],
        reply_to: AI_DONE_REPLY_TO,
        subject: welcome.subject,
        text: welcome.text,
        html: welcome.html,
      },
    });
  } else {
    console.error(`AI Done welcome email skipped: missing buyer email session=${details.sessionId}`);
  }

  await sendResendEmail({
    env,
    fetchImpl,
    idempotencyKey: alertIdempotencyKey(details.sessionId),
    payload: {
      to: [...AI_DONE_INTERNAL_TO],
      reply_to: details.buyerEmail || AI_DONE_REPLY_TO,
      subject: alert.subject,
      text: alert.text,
      html: alert.html,
    },
  });
}

/** Never throws. The webhook uses this so mail cannot fail schedule creation. */
export async function notifyAiDonePurchaseSafely(
  stripe: StripeMailClient,
  session: Stripe.Checkout.Session,
  options?: { env?: AiDoneMailEnv; fetchImpl?: typeof fetch },
): Promise<void> {
  try {
    if (session.payment_status !== "paid") return;
    await sendAiDonePurchaseEmails(stripe, session, options);
  } catch (error) {
    console.error("AI Done post-payment email failed", error instanceof Error ? error.message : "error");
  }
}
