import { PreviewCheckoutButton } from "./checkout";
import {
  ABOUT,
  CHECKLIST,
  CLOSER,
  CONTACT_EMAIL,
  DISCLAIMER,
  GUARANTEE,
  HERO,
  INSIDE,
  PAY,
  PREVIEW,
  PROOF,
  QUESTIONS,
  STEPS,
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
    <div className="field hue-coach jp-preview">
      <div className="jp-banner">
        <div className="wrap">
          <strong>{PREVIEW.label}</strong> {PREVIEW.body}
        </div>
      </div>

      <section className="section coach-hero jp-hero jp-hero-offer" style={{ paddingTop: "56px" }}>
        <div className="wrap hero-grid">
          <div>
            <p className="label">{HERO.label}</p>
            <h1>{HERO.title}</h1>
            <p className="lede">{HERO.lede}</p>
            <div className="jp-kicker">
              {HERO.chips.map((chip) => (
                <span className="jp-chip" key={chip}>
                  {chip}
                </span>
              ))}
            </div>
            <div className="hero-actions">
              <a className="btn" href={`#${PAY.id}`}>
                {HERO.cta}
              </a>
            </div>
            <p className="jp-hero-note">{HERO.note}</p>
            <p className="jp-more">
              <a href={`#${CHECKLIST.id}`}>{HERO.secondary}</a>
            </p>
          </div>
          <img className="coach-shot" src="/images/russ-portrait.webp" alt="Russ Laggan" fetchPriority="high" />
        </div>
      </section>

      <section className="section" id={INSIDE.id}>
        <div className="wrap">
          <p className="label">{INSIDE.label}</p>
          <h2>{INSIDE.title}</h2>
          <p className="lede">{INSIDE.intro}</p>
          <div className="jp-inside">
            {INSIDE.items.map((item) => (
              <article className="lattice-card" key={item.title}>
                <p className="label">{item.label}</p>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{STEPS.label}</p>
          <h2>{STEPS.title}</h2>
          <div className="jp-steps">
            {STEPS.items.map((step) => (
              <article className="lattice-card jp-step" key={step.n}>
                <p className="n">{step.n}</p>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id={PROOF.id} style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{PROOF.label}</p>
          <h2>{PROOF.title}</h2>
          <p className="lede">{PROOF.intro}</p>
          <div className="jp-faq">
            {PROOF.points.map((point) => (
              <article className="lattice-card" key={point}>
                <p>{point}</p>
              </article>
            ))}
          </div>
          <article className="lattice-card" style={{ marginTop: "16px" }}>
            <p className="label">A rule of thumb, not a promise</p>
            <p style={{ marginTop: "10px" }}>{PROOF.rule}</p>
          </article>
          <p className="jp-source">{PROOF.source}</p>
        </div>
      </section>

      <section className="section" id={PAY.id} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <p className="label">{PAY.label}</p>
          <h2>{PAY.title}</h2>
          <div className="offer-shell">
            <div className="offer-card">
              <h2 className="offer-title" style={{ fontSize: "32px", margin: "0" }}>
                {PAY.name}
              </h2>
              <p>{PAY.summary}</p>
              <h3 style={{ marginTop: "28px" }}>{PAY.includedLabel}</h3>
              <ul className="offer-list results">
                {PAY.included.map((item) => (
                  <li key={item}>
                    <Check />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="offer-pay jp-pay">
              <p style={{ color: "#71717a" }}>{PAY.firstLabel}</p>
              <p className="big">{PAY.firstPrice}</p>
              <p>{PAY.firstCaption}</p>
              <div className="split">
                <article>
                  <p className="label">{PAY.secondLabel}</p>
                  <strong>{PAY.secondPrice}</strong>
                  <p>{PAY.secondCaption}</p>
                </article>
              </div>
              <p className="sphere-terms">{PAY.terms}</p>
              <div style={{ marginTop: "22px" }}>
                <PreviewCheckoutButton />
              </div>
              <p style={{ marginTop: "14px", color: "#71717a", fontSize: "14px" }}>
                {PAY.ask}:{" "}
                <a className="jp-mail" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id={GUARANTEE.id} style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{GUARANTEE.label}</p>
          <h2>{GUARANTEE.title}</h2>
          <p className="jp-copy">{GUARANTEE.body}</p>
          <p className="jp-copy">{GUARANTEE.condition}</p>
          <p className="jp-draft">{GUARANTEE.remedy}</p>
          <p className="jp-source">{GUARANTEE.remedyNote}</p>
        </div>
      </section>

      <section className="section" id={CHECKLIST.id} style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{CHECKLIST.label}</p>
          <h2>{CHECKLIST.title}</h2>
          <p className="lede">{CHECKLIST.intro}</p>
          <p className="jp-draft">{CHECKLIST.draft}</p>
          <div className="jp-check">
            {CHECKLIST.items.map((item) => (
              <article className="lattice-card jp-mile" key={item.when}>
                <p className="when">{item.when}</p>
                <h3>{item.title}</h3>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id={ABOUT.id} style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{ABOUT.label}</p>
          <h2>{ABOUT.title}</h2>
          <div className="jp-about">
            <img src={ABOUT.photo} alt={ABOUT.alt} />
            <div>
              {ABOUT.body.map((paragraph) => (
                <p className="jp-copy" key={paragraph}>
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id={QUESTIONS.id} style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{QUESTIONS.label}</p>
          <h2>{QUESTIONS.title}</h2>
          <div className="jp-faq">
            {faq.map((item) => (
              <article className="lattice-card" key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <article className="lattice-card">
            <p className="label">{CLOSER.label}</p>
            <h2 style={{ margin: "10px 0 14px" }}>{CLOSER.title}</h2>
            <p>{CLOSER.body}</p>
            <div className="hero-actions">
              <a className="btn" href={`#${PAY.id}`}>
                {PAY.previewCta}
              </a>
            </div>
          </article>
          <p className="jp-source">{DISCLAIMER}</p>
        </div>
      </section>
    </div>
  );
}
