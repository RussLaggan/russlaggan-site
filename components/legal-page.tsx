import type { ReactNode } from "react";

export const LEGAL_UPDATED = "December 12, 2026";
export const LEGAL_EMAIL = "russ@russlaggan.com";

export function LegalPage({
  title,
  updated = LEGAL_UPDATED,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <main className="field legal-doc">
      <div className="wrap legal-doc-wrap">
        <p className="label">Legal</p>
        <h1>{title}</h1>
        <p className="legal-updated">Last updated: {updated}</p>
        {children}
      </div>
    </main>
  );
}

/** A link that opens the cookie preferences (vanilla-cookieconsent hooks data-cc). */
export function PreferencesLink({ children }: { children: ReactNode }) {
  return (
    <a href="/do-not-sell" data-cc="show-preferencesModal" className="legal-pref-link">
      {children}
    </a>
  );
}
