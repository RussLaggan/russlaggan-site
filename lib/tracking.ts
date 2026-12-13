/**
 * Tracking slots. Every ID is EMPTY on purpose: no pixel or tag loads until an
 * owner pastes a real ID here AND the visitor has accepted the matching
 * consent category (analytics or marketing). Nothing in this file runs
 * before consent.
 *
 * - ga4MeasurementId   e.g. "G-XXXXXXXXXX"      (analytics category)
 * - googleAdsId        e.g. "AW-XXXXXXXXXX"     (marketing category)
 * - metaPixelId        e.g. "1234567890"        (marketing category)
 */
export const TRACKING_IDS = {
  ga4MeasurementId: "",
  googleAdsId: "",
  metaPixelId: "",
} as const satisfies Record<string, string>;

type Win = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
  _fbq?: unknown;
};

const loaded = new Set<string>();

/** True when a tag from this slot has already been injected on this page view. */
export function wasLoaded(slot: string) {
  return loaded.has(slot);
}

function inject(src: string) {
  const el = document.createElement("script");
  el.async = true;
  el.src = src;
  document.head.appendChild(el);
}

function loadGoogleTag(id: string) {
  const w = window as Win;
  const key = `gtag:${id}`;
  if (!id || loaded.has(key)) return;
  if (!loaded.has("gtag.js")) {
    loaded.add("gtag.js");
    inject(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
    w.gtag?.("js", new Date());
  }
  loaded.add(key);
  w.gtag?.("config", id);
}

function loadMetaPixel(id: string) {
  const w = window as Win;
  if (!id || loaded.has("meta")) return;
  loaded.add("meta");
  if (!w.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else (fbq.queue as unknown[]).push(args);
    } as NonNullable<Win["fbq"]>;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    w.fbq = fbq;
    w._fbq = fbq;
    inject("https://connect.facebook.net/en_US/fbevents.js");
  }
  w.fbq("init", id);
  w.fbq("track", "PageView");
}

/** Call with the visitor's current choices. Safe to call repeatedly. */
export function applyConsent(choices: { analytics: boolean; marketing: boolean }) {
  const w = window as Win;
  w.gtag?.("consent", "update", {
    analytics_storage: choices.analytics ? "granted" : "denied",
    ad_storage: choices.marketing ? "granted" : "denied",
    ad_user_data: choices.marketing ? "granted" : "denied",
    ad_personalization: choices.marketing ? "granted" : "denied",
  });
  if (choices.analytics) loadGoogleTag(TRACKING_IDS.ga4MeasurementId);
  if (choices.marketing) {
    loadGoogleTag(TRACKING_IDS.googleAdsId);
    loadMetaPixel(TRACKING_IDS.metaPixelId);
  }
}

/** True when a loaded tracker belongs to a category the visitor no longer allows. */
export function needsReload(choices: { analytics: boolean; marketing: boolean }) {
  const analyticsLoaded = [...loaded].some((k) => k.startsWith("gtag:") && k !== `gtag:${TRACKING_IDS.googleAdsId}`);
  const marketingLoaded = loaded.has("meta") || (TRACKING_IDS.googleAdsId !== "" && loaded.has(`gtag:${TRACKING_IDS.googleAdsId}`));
  return (analyticsLoaded && !choices.analytics) || (marketingLoaded && !choices.marketing);
}
