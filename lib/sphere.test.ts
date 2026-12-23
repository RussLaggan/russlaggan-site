import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { isPartnershipCheckout } from "./ai-done-partnership.ts";
import {
  SPHERE_INTRO_AMOUNT_OFF,
  SPHERE_INTRO_COUPON_ID_DEFAULT,
  SPHERE_OFFER,
  SPHERE_PAGE,
  SPHERE_PRICE_ID_DEFAULT,
  SPHERE_PRODUCT_ID_DEFAULT,
  SPHERE_COMMITMENT_MONTHS,
  SPHERE_SUBMIT_MESSAGE,
  eventCarriesRunMySphere,
  isRunMySphereMetadata,
  sphereCheckoutSessionParams,
  sphereConfig,
  sphereIntroCouponIsReady,
  sphereRecurringPriceIsReady,
  sphereThankYouState,
} from "./sphere.ts";

const ORIGIN = "https://www.russlaggan.com";

function read(path: string) {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

test("sphere config defaults to the live product, price, and intro coupon", () => {
  const config = sphereConfig({} as NodeJS.ProcessEnv);
  assert.equal(config.productId, SPHERE_PRODUCT_ID_DEFAULT);
  assert.equal(config.productId, "prod_VnrQOPZmJYCVzA");
  assert.equal(config.priceId, SPHERE_PRICE_ID_DEFAULT);
  assert.equal(config.priceId, "price_1UmFhkKFIl1mC1gNRGkY1rSA");
  assert.equal(config.introCouponId, SPHERE_INTRO_COUPON_ID_DEFAULT);
  assert.equal(config.introCouponId, "5bolmaNv");
  assert.equal(config.aiDonePriceId, "");
  assert.equal(SPHERE_INTRO_AMOUNT_OFF, 40000);
});

test("sphere config env overrides are trimmed and the AI Done price stays optional", () => {
  const config = sphereConfig({
    STRIPE_SPHERE_PRODUCT_ID: " prod_override ",
    STRIPE_SPHERE_PRICE_ID: " price_override ",
    STRIPE_SPHERE_INTRO_COUPON_ID: " coupon_override ",
    STRIPE_SPHERE_AI_DONE_PRICE_ID: " price_addon ",
  } as NodeJS.ProcessEnv);
  assert.equal(config.productId, "prod_override");
  assert.equal(config.priceId, "price_override");
  assert.equal(config.introCouponId, "coupon_override");
  assert.equal(config.aiDonePriceId, "price_addon");
});

test("sphere checkout is a subscription with the intro coupon and no promo-code field", () => {
  const params = sphereCheckoutSessionParams({
    origin: ORIGIN,
    priceId: SPHERE_PRICE_ID_DEFAULT,
    couponId: SPHERE_INTRO_COUPON_ID_DEFAULT,
  });
  assert.equal(params.mode, "subscription");
  assert.deepEqual(params.line_items, [{ price: SPHERE_PRICE_ID_DEFAULT, quantity: 1 }]);
  assert.deepEqual(params.discounts, [{ coupon: SPHERE_INTRO_COUPON_ID_DEFAULT }]);
  assert.equal("allow_promotion_codes" in params, false);
  assert.equal(params.billing_address_collection, "auto");
  assert.deepEqual(params.phone_number_collection, { enabled: true });
  assert.equal(params.custom_text?.submit?.message, SPHERE_SUBMIT_MESSAGE);
  assert.equal(
    params.custom_text?.submit?.message,
    "6-month minimum commitment: $97 for Month 1, then $497/month for at least months 2 through 6",
  );
  assert.equal(params.custom_text?.terms_of_service_acceptance, undefined);
  assert.equal(params.consent_collection, undefined);
  assert.deepEqual(params.metadata, {
    offer: SPHERE_OFFER,
    site_page: SPHERE_PAGE,
    commitment_months: SPHERE_COMMITMENT_MONTHS,
  });
  assert.equal(SPHERE_COMMITMENT_MONTHS, "6");
  assert.deepEqual(params.subscription_data?.metadata, params.metadata);
  assert.equal(
    params.success_url,
    `${ORIGIN}/sphere/thank-you?session_id={CHECKOUT_SESSION_ID}`,
  );
  assert.equal(params.cancel_url, `${ORIGIN}/sphere?checkout=cancelled#pricing`);
  assert.equal(JSON.stringify(params).includes("allow_promotion_codes"), false);
});

test("AI Done bolt-on is omitted until a price exists and the form asks for it", () => {
  const asked = sphereCheckoutSessionParams({
    origin: ORIGIN,
    priceId: SPHERE_PRICE_ID_DEFAULT,
    couponId: SPHERE_INTRO_COUPON_ID_DEFAULT,
    addon: "ai-done",
  });
  assert.deepEqual(asked.line_items, [{ price: SPHERE_PRICE_ID_DEFAULT, quantity: 1 }]);
  assert.equal(asked.metadata?.addon, undefined);

  const priced = sphereCheckoutSessionParams({
    origin: ORIGIN,
    priceId: SPHERE_PRICE_ID_DEFAULT,
    couponId: SPHERE_INTRO_COUPON_ID_DEFAULT,
    aiDonePriceId: "price_addon",
    addon: "ai-done",
  });
  assert.deepEqual(priced.line_items, [
    { price: SPHERE_PRICE_ID_DEFAULT, quantity: 1 },
    { price: "price_addon", quantity: 1 },
  ]);
  assert.equal(priced.metadata?.offer, SPHERE_OFFER);
  assert.equal(priced.metadata?.commitment_months, "6");
  assert.equal(priced.metadata?.addon, "ai-done");
  assert.equal(priced.subscription_data?.metadata?.addon, "ai-done");
  assert.equal(priced.subscription_data?.metadata?.commitment_months, "6");
});

test("sphere price and intro coupon must match the live shape", () => {
  const ready = {
    active: true,
    type: "recurring",
    recurring: { interval: "month" },
    product: SPHERE_PRODUCT_ID_DEFAULT,
  };
  assert.equal(sphereRecurringPriceIsReady(ready, SPHERE_PRODUCT_ID_DEFAULT), true);
  assert.equal(sphereRecurringPriceIsReady({ ...ready, active: false }, SPHERE_PRODUCT_ID_DEFAULT), false);
  assert.equal(sphereRecurringPriceIsReady({ ...ready, type: "one_time", recurring: null }, SPHERE_PRODUCT_ID_DEFAULT), false);
  assert.equal(
    sphereRecurringPriceIsReady({ ...ready, recurring: { interval: "year" } }, SPHERE_PRODUCT_ID_DEFAULT),
    false,
  );
  assert.equal(sphereRecurringPriceIsReady({ ...ready, product: "prod_other" }, SPHERE_PRODUCT_ID_DEFAULT), false);

  const coupon = {
    valid: true,
    duration: "once",
    amount_off: 40000,
    applies_to: { products: [SPHERE_PRODUCT_ID_DEFAULT] },
  };
  assert.equal(sphereIntroCouponIsReady(coupon, SPHERE_PRODUCT_ID_DEFAULT), true);
  assert.equal(sphereIntroCouponIsReady({ ...coupon, applies_to: undefined }, SPHERE_PRODUCT_ID_DEFAULT), true);
  assert.equal(sphereIntroCouponIsReady({ ...coupon, duration: "forever" }, SPHERE_PRODUCT_ID_DEFAULT), false);
  assert.equal(sphereIntroCouponIsReady({ ...coupon, amount_off: 10000 }, SPHERE_PRODUCT_ID_DEFAULT), false);
  assert.equal(sphereIntroCouponIsReady({ ...coupon, valid: false }, SPHERE_PRODUCT_ID_DEFAULT), false);
  assert.equal(
    sphereIntroCouponIsReady({ ...coupon, applies_to: { products: ["prod_other"] } }, SPHERE_PRODUCT_ID_DEFAULT),
    false,
  );
});

test("runmysphere is ignored by the AI Done partnership check and by both webhook paths", () => {
  assert.equal(isRunMySphereMetadata({ offer: "runmysphere" }), true);
  assert.equal(isRunMySphereMetadata({ offer: "ai_done_12mo" }), false);
  assert.equal(isRunMySphereMetadata(null), false);
  assert.equal(
    isPartnershipCheckout({ mode: "subscription", metadata: { offer: "runmysphere", site_page: "/sphere" } }),
    false,
  );
  assert.equal(eventCarriesRunMySphere({ metadata: { offer: "runmysphere" } }), true);
  assert.equal(
    eventCarriesRunMySphere({
      metadata: {},
      parent: { type: "subscription_details", subscription_details: { metadata: { offer: "runmysphere" } } },
    }),
    true,
  );
  assert.equal(eventCarriesRunMySphere({ metadata: { offer: "ai_done_12mo" } }), false);
  assert.equal(eventCarriesRunMySphere({ metadata: null, parent: { type: "quote_details", subscription_details: null } }), false);

  const aiDone = read("./ai-done-webhook.ts");
  const coaching = read("../app/api/stripe-webhook/route.ts");
  const dedicated = read("../app/api/stripe/webhook/route.ts");
  assert.match(aiDone, /if \(eventCarriesRunMySphere\(event\.data\.object\)\)/);
  assert.ok(aiDone.indexOf("eventCarriesRunMySphere(event.data.object)") < aiDone.indexOf("handleCheckoutCompleted(stripe, session)"));
  assert.match(coaching, /if \(isRunMySphereMetadata\(subscription\.metadata\)\)/);
  assert.ok(
    coaching.indexOf("isRunMySphereMetadata(subscription.metadata)") < coaching.indexOf("subscriptionSchedules.create"),
  );
  assert.equal(dedicated.includes("handleAiDoneStripeEvent"), true);
});

test("thank-you state follows the Sphere subscription, not another offer", () => {
  assert.equal(sphereThankYouState(null), "unverified");
  assert.equal(
    sphereThankYouState({ mode: "subscription", payment_status: "paid", metadata: { offer: "runmysphere" } }),
    "enrolled",
  );
  assert.equal(
    sphereThankYouState({ mode: "subscription", payment_status: "unpaid", metadata: { offer: "runmysphere" } }),
    "pending",
  );
  assert.equal(
    sphereThankYouState({ mode: "subscription", payment_status: "paid", metadata: { offer: "ai_done_12mo" } }),
    "mismatch",
  );
  assert.equal(
    sphereThankYouState({ mode: "payment", payment_status: "paid", metadata: { offer: "runmysphere" } }),
    "mismatch",
  );
});

test("sphere page copy stays practical, unhyped, and free of a phone number", () => {
  const copy = read("../app/sphere/copy.ts");
  const view = read("../app/sphere/view.tsx");
  const page = read("../app/sphere/page.tsx");
  const thanks = read("../app/sphere/thank-you/page.tsx");
  const route = read("../app/api/sphere-checkout/route.ts");
  const joined = [copy, view, page, thanks].join("\n");
  assert.equal(joined.includes("—"), false);
  assert.equal(joined.includes("–"), false);
  assert.equal(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(joined), false);
  assert.equal(joined.includes("tel:"), false);
  assert.equal(copy.includes("russ@russlaggan.com"), true);
  assert.equal(copy.includes("Start Month 1 for $97"), true);
  assert.equal(copy.includes("Then $497/month · 6-month minimum commitment"), true);
  assert.equal(copy.includes("A full list of every agent in your market, with a dossier on each one"), true);
  assert.equal(copy.includes("Your Sphere funnels, built for you"), true);
  assert.equal(/cancel anytime/i.test(joined), false);
  assert.equal(/month to month/i.test(joined), false);
  assert.equal(/lock-in/i.test(joined), false);
  assert.equal(joined.includes("consent_collection"), false);
  assert.equal(copy.includes("handed a login and a hope"), true);
  assert.equal(copy.includes("Russ holds the method. Brett holds the systems."), true);
  assert.equal(copy.includes("formerly VP of Training and VP of Growth at eXp Realty and Vice President of Recruiting at Fathom Realty"), true);
  assert.equal(copy.includes("testimonial"), false);
  assert.equal(copy.includes("coming soon"), false);
  assert.equal(view.includes("BuyButton"), true);
  assert.equal(view.includes("aiDoneLabel"), false);
  assert.equal(read("../app/sphere/checkout.tsx").includes('action="/api/sphere-checkout"'), true);
  assert.equal(thanks.includes("THANK_YOU.next"), true);
  assert.equal(thanks.includes("CONTACT_EMAIL"), true);
  assert.equal(copy.includes("kick off your sphere capture and GoHighLevel setup"), true);
  assert.equal(copy.includes("If your checkout just went through, you're in."), true);
  assert.equal(copy.includes("Month 1 is paid."), true);
  assert.equal(route.includes("allow_promotion_codes"), false);
  assert.equal(route.includes("STRIPE_SECRET_KEY"), true);
  assert.equal(route.includes("sphereCheckoutSessionParams"), true);
  assert.equal(read("../app/sitemap.ts").includes('"/sphere"'), true);
  assert.equal(read("../app/robots.ts").includes('"/sphere/thank-you"'), true);
});
