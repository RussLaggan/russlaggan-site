import { NextResponse } from "next/server";
import Stripe from "stripe";
import {
  SPHERE_ADDON_AI_DONE,
  SPHERE_PAGE,
  sphereCheckoutSessionParams,
  sphereConfig,
  sphereIntroCouponIsReady,
  sphereRecurringPriceIsReady,
} from "@/lib/sphere";

export const runtime = "nodejs";

function back(origin: string, reason: string) {
  return NextResponse.redirect(`${origin}${SPHERE_PAGE}?checkout=${reason}#pricing`, 303);
}

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  let addon = "";
  try {
    const form = await request.formData();
    addon = String(form.get("addon") || "");
  } catch {
    // No form body: sell the base Sphere subscription.
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    console.error("sphere checkout missing configuration");
    return back(origin, "unavailable");
  }

  const config = sphereConfig();
  const stripe = new Stripe(secret);
  try {
    const price = await stripe.prices.retrieve(config.priceId);
    if (!sphereRecurringPriceIsReady(price, config.productId)) {
      console.error("sphere price is not an active monthly price on the Sphere product");
      return back(origin, "unavailable");
    }

    const coupon = await stripe.coupons.retrieve(config.introCouponId);
    if (!sphereIntroCouponIsReady(coupon, config.productId)) {
      console.error("sphere intro coupon is not a valid one-time $400 discount on the Sphere product");
      return back(origin, "unavailable");
    }

    if (addon === SPHERE_ADDON_AI_DONE && !config.aiDonePriceId) {
      console.error("sphere AI Done bolt-on was requested before a price is configured; selling Sphere alone");
    }

    const session = await stripe.checkout.sessions.create(
      sphereCheckoutSessionParams({
        origin,
        priceId: price.id,
        couponId: coupon.id,
        aiDonePriceId: config.aiDonePriceId,
        addon,
      }),
    );
    if (session.url) return NextResponse.redirect(session.url, 303);
  } catch (error) {
    console.error("sphere checkout failed", error instanceof Error ? error.message : "error");
  }

  return back(origin, "unavailable");
}
