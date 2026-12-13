import { BuyButton, CheckoutNotice } from "./checkout";
import {
  CLOSER,
  CONTACT_EMAIL,
  HERO,
  LEADS,
  PRICING,
  QUESTIONS,
  RUNS,
  STEPS,
  TIERS,
  faq,
} from "./copy";

function Check() {
  return (
    <svg viewBox="0 0 20 20" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function PageView() {
  return (
    <div className="field hue-coach sphere">
      <section className="section coach-hero" style={{ paddingTop: "72px" }}>
        <div className="wrap hero-grid">
          <div>
            <p className="label">{HERO.label}</p>
            <h1>
              {HERO.titleLead}
              <em>{HERO.titleEm}</em>
            </h1>
            <p className="lede">{HERO.lede}</p>
            <div className="hero-actions">
              <BuyButton />
            </div>
            <p className="sphere-more">
              <a href={`#${STEPS.id}`}>{HERO.secondary}</a>
            </p>
          </div>
          <img
            className="coach-shot"
            src="/images/russ-portrait.webp"
            alt="Russ Laggan"
            fetchPriority="high"
          />
        </div>
      </section>

      <section className="section" id={STEPS.id}>
        <div className="wrap" style={{ maxWidth: "760px" }}>
          <p className="label">{STEPS.label}</p>
          <h2>{STEPS.title}</h2>
          <p className="lede">{STEPS.intro}</p>
          <div className="sphere-steps">
            {STEPS.items.map((step) => (
              <article key={step.n} className="lattice-card">
                <p className="label">{step.n}</p>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <p className="label">{TIERS.label}</p>
          <h2>{TIERS.title}</h2>
          <p className="lede">{TIERS.intro}</p>
          <div className="sphere-tiers">
            {TIERS.items.map((item) => (
              <article key={item.tier} className={item.quiet ? "lattice-card sphere-tier is-quiet" : "lattice-card sphere-tier"}>
                <p className="tier-mark">{item.tier}</p>
                <h3>{item.name}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="label">{RUNS.label}</p>
          <h2>{RUNS.title}</h2>
          <div className="cards two">
            {RUNS.items.map((item) => (
              <article key={item.title} className="lattice-card">
                <p className="label">{item.label}</p>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <p className="label">{LEADS.label}</p>
          <h2>{LEADS.title}</h2>
          <p className="lede">{LEADS.intro}</p>
          <div className="sphere-hosts">
            {LEADS.people.map((person) => (
              <article key={person.name} className="lattice-card sphere-host">
                <img src={person.photo} alt={person.alt} />
                <div>
                  <p className="label">{person.role}</p>
                  <h3>{person.name}</h3>
                  <p>{person.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id={PRICING.id}>
        <div className="wrap">
          <p className="label">{PRICING.label}</p>
          <h2>{PRICING.title}</h2>
          <div className="offer-shell">
            <div className="offer-card">
              <h2 className="offer-title" style={{ fontSize: "32px", margin: "0" }}>
                {PRICING.name}
              </h2>
              <p>{PRICING.summary}</p>
              <h3 style={{ marginTop: "28px" }}>{PRICING.includedLabel}</h3>
              <ul className="offer-list results">
                {PRICING.included.map((item) => (
                  <li key={item}>
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="offer-pay">
              <CheckoutNotice />
              <p style={{ color: "#71717a" }}>{PRICING.eyebrow}</p>
              <p className="big">{PRICING.price}</p>
              <p>{PRICING.priceCaption}</p>
              <p style={{ marginTop: "8px" }}>{PRICING.thenPrice}</p>
              <p className="sphere-terms">{PRICING.terms}</p>
              <div style={{ marginTop: "22px" }}>
                <BuyButton />
              </div>
              <p style={{ marginTop: "14px", color: "#71717a", fontSize: "14px" }}>{PRICING.secure}</p>
              <p style={{ marginTop: "14px", color: "#71717a", fontSize: "14px" }}>
                {PRICING.ask}:{" "}
                <a className="mail" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ maxWidth: "760px" }}>
          <p className="label">{QUESTIONS.label}</p>
          <h2>{QUESTIONS.title}</h2>
          <div className="sphere-steps">
            {faq.map((item) => (
              <article key={item.q} className="lattice-card">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ maxWidth: "760px" }}>
          <article className="lattice-card">
            <p className="label">{CLOSER.label}</p>
            <h2 style={{ margin: "10px 0 14px" }}>{CLOSER.title}</h2>
            <p>{HERO.lede}</p>
            <div className="hero-actions">
              <BuyButton />
            </div>
            <p style={{ marginTop: "16px" }}>
              <a className="mail" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
