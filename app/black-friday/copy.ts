/**
 * Sale landing page copy. Voice is "we". No em dashes.
 * Each route has its own sale name. /black-friday stays "Black Friday sale".
 * /cyber-monday is "Cyber Monday sale".
 * There is no end date on the page on purpose.
 */
export const SALE_PATHS = ["/black-friday", "/cyber-monday"] as const;
export type SalePath = (typeof SALE_PATHS)[number];

export const SALE_NAME_BY_PATH: Record<SalePath, string> = {
  "/black-friday": "Black Friday sale",
  "/cyber-monday": "Cyber Monday sale",
};

export const CTA_BY_PATH: Record<SalePath, string> = {
  "/black-friday": "Start for $1,000 today",
  "/cyber-monday": "Start for $1,000",
};

/** Used when a sale checkout does not name an allowed page. */
export const DEFAULT_SALE_PATH: SalePath = "/black-friday";

export function saleReturnPath(value: string | null | undefined): SalePath | null {
  if (!value) return null;
  const path = value.length > 1 && value.endsWith("/") ? value.slice(0, -1) : value;
  if (path === "/black-friday" || path === "/cyber-monday") return path;
  return null;
}

/** Sale page for cancel and error returns. Form value wins, then the referer, then the default. */
export function saleReturnPage(formValue: string | null | undefined, referer?: string | null): SalePath {
  const fromForm = saleReturnPath(formValue);
  if (fromForm) return fromForm;
  if (referer) {
    try {
      const fromReferer = saleReturnPath(new URL(referer).pathname);
      if (fromReferer) return fromReferer;
    } catch {
      // Malformed referer. Use the default sale page.
    }
  }
  return DEFAULT_SALE_PATH;
}

export const SALE_CODE = "LARRYSDISCOUNT";

export const SALE = {
  product: "AI Done: 12-Month Partnership",
  intro:
    "We start with the AI you already use and get it set up right, then add the Grok and Claude workflows we use in our own business.",
  priceLabel: "Setup today",
  regular: "$2,500",
  price: "$1,000",
  codeNote: `Code ${SALE_CODE} is applied for you at checkout.`,
  thenPrice: "then $497 a month",
  thenCaption: "for 12 months starting next month",
  commitment: "12-month commitment",
  cta: CTA_BY_PATH["/black-friday"],
  secure: "Secure checkout by Stripe. Nothing to copy or paste.",
  deliveredTitle: "What you get",
  monthOneLabel: "Month 1, the full systems buildout",
  ongoingLabel: "Months 2 through 12",
  terms: `$1,000 setup today with code ${SALE_CODE} (regular $2,500), then $497 a month for 12 months starting next month. Monthly billing ends after those 12 payments. Continuing after that is optional, month to month, at $497.`,
  details: "Full details on the AI Done page",
  /** Shown on the Stripe Checkout pay button when the code is pre-applied. */
  checkoutSubmit: `Code ${SALE_CODE} applied: $1,000 setup today, then $497/month for 12 months starting next month.`,
};

export function saleTitle(path: SalePath) {
  return `${SALE_NAME_BY_PATH[path]}: AI Done`;
}
