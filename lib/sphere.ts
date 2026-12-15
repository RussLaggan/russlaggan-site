import type Stripe from "stripe";

/** Live Sphere product on Laggan Holdings LLC. Env overrides replace these IDs; they do not change the offer. */
export const SPHERE_OFFER = "runmysphere";
export const SPHERE_PAGE = "/sphere";
export const SPHERE_ADDON_AI_DONE = "ai-done";

export const SPHERE_PRODUCT_ID_DEFAULT = "prod_VnrQOPZmJYCVzA";
export const SPHERE_PRICE_ID_DEFAULT = "price_1UmFhkKFIl1mC1gNRGkY1rSA";
export const SPHERE_INTRO_COUPON_ID_DEFAULT = "5bolmaNv";
/** $400 off once, so the $497 monthly price bills $97 on the first invoice. */
export const SPHERE_INTRO_AMOUNT_OFF = 40000;

export const SPHERE_COMMITMENT_MONTHS = "6";
/** Shown beside the pay button. No terms checkbox: the live account's ToS URL was not confirmed. */
export const SPHERE_SUBMIT_MESSAGE =
  "6-month minimum commitment: $97 for Month 1, then $497/month for at least months 2 through 6";

export type SphereConfig = {
  productId: string;
  priceId: string;
  introCouponId: string;
  /**
   * AI Done bolt-on. Empty until the price is decided.
   * Set STRIPE_SPHERE_AI_DONE_PRICE_ID and post addon=ai-done to append it.
   */
  aiDonePriceId: string;
};

function envValue(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

export function sphereConfig(env: NodeJS.ProcessEnv = process.env): SphereConfig {
  return {
    productId: envValue(env.STRIPE_SPHERE_PRODUCT_ID, SPHERE_PRODUCT_ID_DEFAULT),
    priceId: envValue(env.STRIPE_SPHERE_PRICE_ID, SPHERE_PRICE_ID_DEFAULT),
    introCouponId: envValue(env.STRIPE_SPHERE_INTRO_COUPON_ID, SPHERE_INTRO_COUPON_ID_DEFAULT),
    aiDonePriceId: env.STRIPE_SPHERE_AI_DONE_PRICE_ID?.trim() ?? "",
  };
}

export function isRunMySphereMetadata(metadata: { offer?: string | null } | null | undefined): boolean {
  return metadata?.offer === SPHERE_OFFER;
}

/** Session, subscription, or invoice (including the subscription snapshot on the invoice parent). */
export function eventCarriesRunMySphere(object: object): boolean {
  const record = object as {
    metadata?: { offer?: string | null } | null;
    parent?: {
      type?: string | null;
      subscription_details?: { metadata?: { offer?: string | null } | null } | null;
    } | null;
  };
  if (isRunMySphereMetadata(record.metadata)) return true;
  const parent = record.parent;
  if (parent?.type === "subscription_details") {
    return isRunMySphereMetadata(parent.subscription_details?.metadata);
  }
  return false;
}

type PriceLike = {
  active: boolean;
  type: string;
  recurring: { interval: string } | null;
  product: string | { id: string } | null;
};

export function sphereRecurringPriceIsReady(price: PriceLike, productId: string): boolean {
  if (!price.active || price.type !== "recurring" || price.recurring?.interval !== "month") return false;
  const product = typeof price.product === "string" ? price.product : price.product?.id;
  return product === productId;
}

type CouponLike = {
  valid: boolean;
  duration: string;
  amount_off: number | null;
  applies_to?: { products: string[] } | null;
};

/** Once, $400 off, and limited to Sphere when Stripe returns a product restriction. */
export function sphereIntroCouponIsReady(coupon: CouponLike, productId: string): boolean {
  if (!coupon.valid || coupon.duration !== "once" || coupon.amount_off !== SPHERE_INTRO_AMOUNT_OFF) return false;
  const products = coupon.applies_to?.products;
  if (products && products.length > 0 && !products.includes(productId)) return false;
  return true;
}

/**
 * Subscription checkout for Sphere.
 * The intro coupon is applied with discounts. allow_promotion_codes is omitted;
 * Stripe rejects a session that sends both.
 * The AI Done bolt-on is a second line item only when a price exists and the form asks for it.
 */
export function sphereCheckoutSessionParams(input: {
  origin: string;
  priceId: string;
  couponId: string;
  aiDonePriceId?: string;
  addon?: string | null;
}): Stripe.Checkout.SessionCreateParams {
  const addon =
    input.addon === SPHERE_ADDON_AI_DONE && input.aiDonePriceId ? SPHERE_ADDON_AI_DONE : null;
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [{ price: input.priceId, quantity: 1 }];
  if (addon && input.aiDonePriceId) lineItems.push({ price: input.aiDonePriceId, quantity: 1 });

  const metadata: Stripe.MetadataParam = {
    offer: SPHERE_OFFER,
    site_page: SPHERE_PAGE,
    commitment_months: SPHERE_COMMITMENT_MONTHS,
    ...(addon ? { addon } : {}),
  };

  return {
    mode: "subscription",
    line_items: lineItems,
    discounts: [{ coupon: input.couponId }],
    billing_address_collection: "auto",
    phone_number_collection: { enabled: true },
    custom_text: { submit: { message: SPHERE_SUBMIT_MESSAGE } },
    metadata,
    subscription_data: {
      description: "RunMySphere (Sphere)",
      metadata,
    },
    success_url: `${input.origin}${SPHERE_PAGE}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${input.origin}${SPHERE_PAGE}?checkout=cancelled#pricing`,
  };
}

export type SphereThankYou = "enrolled" | "pending" | "unverified" | "mismatch";

export function sphereThankYouState(
  session: {
    mode?: string | null;
    payment_status?: string | null;
    metadata?: { offer?: string | null } | null;
  } | null,
): SphereThankYou {
  if (!session) return "unverified";
  if (!isRunMySphereMetadata(session.metadata) || session.mode !== "subscription") return "mismatch";
  if (session.payment_status === "paid" || session.payment_status === "no_payment_required") return "enrolled";
  if (session.payment_status === "unpaid") return "pending";
  return "unverified";
}
