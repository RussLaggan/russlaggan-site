"use client";

import { useEffect } from "react";
import * as CookieConsent from "vanilla-cookieconsent";
import "vanilla-cookieconsent/dist/cookieconsent.css";
import { applyConsent, needsReload } from "@/lib/tracking";

function choices() {
  return {
    analytics: CookieConsent.acceptedCategory("analytics"),
    marketing: CookieConsent.acceptedCategory("marketing"),
  };
}

function sync() {
  const c = choices();
  if (needsReload(c)) {
    // A tracker that already loaded cannot be unloaded. Reload so it does not run.
    window.location.reload();
    return;
  }
  applyConsent(c);
}

export function Consent() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await CookieConsent.run({
        revision: 1,
        autoClearCookies: true,
        disablePageInteraction: false,
        guiOptions: {
          consentModal: { layout: "box inline", position: "bottom left", equalWeightButtons: true, flipButtons: false },
          preferencesModal: { layout: "box", equalWeightButtons: true, flipButtons: false },
        },
        onConsent: sync,
        onChange: sync,
        categories: {
          necessary: { enabled: true, readOnly: true },
          analytics: {
            autoClear: { cookies: [{ name: /^_ga/ }, { name: "_gid" }, { name: /^_gat/ }] },
          },
          marketing: {
            autoClear: { cookies: [{ name: "_fbp" }, { name: "_fbc" }, { name: /^_gcl/ }, { name: "IDE" }, { name: "test_cookie" }] },
          },
        },
        language: {
          default: "en",
          translations: {
            en: {
              consentModal: {
                title: "Your privacy choices",
                description:
                  "We use necessary cookies to run this site. With your permission we would also use analytics and marketing cookies and pixels to understand how the site is used and to show relevant ads. Nothing optional runs until you choose.",
                acceptAllBtn: "Accept all",
                acceptNecessaryBtn: "Reject all",
                showPreferencesBtn: "Manage preferences",
                footer:
                  '<a href="/privacy">Privacy Policy</a><a href="/cookies">Cookie Policy</a><a href="/do-not-sell">Do Not Sell or Share My Personal Information</a>',
              },
              preferencesModal: {
                title: "Cookie preferences",
                acceptAllBtn: "Accept all",
                acceptNecessaryBtn: "Reject all",
                savePreferencesBtn: "Save preferences",
                closeIconLabel: "Close",
                serviceCounterLabel: "Service|Services",
                sections: [
                  {
                    title: "How we use cookies",
                    description:
                      'Choose which optional cookies and pixels you allow. You can change this at any time from the footer. Read our <a href="/cookies">Cookie Policy</a> and <a href="/privacy">Privacy Policy</a>.',
                  },
                  {
                    title: "Strictly necessary",
                    description:
                      "Needed for the site to work, such as remembering this choice and securing checkout and forms. These are always on.",
                    linkedCategory: "necessary",
                  },
                  {
                    title: "Analytics",
                    description:
                      "Help us understand how visitors use the site (for example Google Analytics). Off until you allow it.",
                    linkedCategory: "analytics",
                  },
                  {
                    title: "Marketing and retargeting",
                    description:
                      "Used to measure ads and show relevant ads on other sites (for example the Meta Pixel and Google Ads). Off until you allow it. Turning this off is how you opt out of the sale or sharing of your personal information for cross-context behavioral advertising.",
                    linkedCategory: "marketing",
                  },
                  {
                    title: "More information",
                    description: 'Questions? Email <a href="mailto:russ@russlaggan.com">russ@russlaggan.com</a>.',
                  },
                ],
              },
            },
          },
        },
      });
      if (cancelled) return;
      // Honor Global Privacy Control: no saved choice yet means optional categories stay off.
      const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
      if (gpc && !CookieConsent.validConsent()) CookieConsent.acceptCategory([]);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
