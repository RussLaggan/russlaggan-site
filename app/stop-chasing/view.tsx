import {
  ABOUT,
  CLOSER,
  DISCLAIMER,
  HERO,
  LEARN,
  PREVIEW,
  PROBLEM,
  PROOF,
  QUESTIONS,
  REGISTER,
  faq,
} from "./copy";
import { RegisterForm } from "./register-form";

export function PageView() {
  return (
    <div className="field hue-coach jp-preview">
      <div className="jp-banner">
        <div className="wrap">
          <strong>{PREVIEW.label}</strong> {PREVIEW.body}
        </div>
      </div>

      <section className="section coach-hero jp-hero" style={{ paddingTop: "56px" }}>
        <div className="wrap hero-grid">
          <div>
            <p className="label">{HERO.label}</p>
            <h1>
              {HERO.titleLead}
              <em>{HERO.titleEm}</em>
            </h1>
            <p className="lede">{HERO.lede}</p>
            <div className="jp-kicker">
              {HERO.chips.map((chip) => (
                <span className="jp-chip" key={chip}>
                  {chip}
                </span>
              ))}
            </div>
            <div className="hero-actions">
              <a className="btn" href={`#${REGISTER.id}`}>
                {HERO.cta}
              </a>
            </div>
            <p className="jp-hero-note">{HERO.note}</p>
            <p className="jp-more">
              <a href={`#${LEARN.id}`}>{HERO.secondary}</a>
            </p>
          </div>
          <img className="coach-shot" src="/images/russ-portrait.webp" alt="Russ Laggan" fetchPriority="high" />
        </div>
      </section>

      <section className="section" id={PROBLEM.id}>
        <div className="wrap jp-narrow">
          <p className="label">{PROBLEM.label}</p>
          <h2>{PROBLEM.title}</h2>
          {PROBLEM.body.map((paragraph) => (
            <p className="jp-copy" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="section" id={PROOF.id} style={{ paddingTop: 0 }}>
        <div className="wrap">
          <p className="label">{PROOF.label}</p>
          <h2>{PROOF.title}</h2>
          <p className="lede">{PROOF.intro}</p>
          <div className="jp-proof">
            {PROOF.stats.map((stat) => (
              <article className="lattice-card jp-stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
                <em>{stat.note}</em>
              </article>
            ))}
          </div>
          <article className="lattice-card" style={{ marginTop: "16px" }}>
            <p className="label">{PROOF.ruleLabel}</p>
            <p style={{ marginTop: "10px" }}>{PROOF.rule}</p>
          </article>
          <p className="jp-source">{PROOF.source}</p>
        </div>
      </section>

      <section className="section" id={LEARN.id} style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{LEARN.label}</p>
          <h2>{LEARN.title}</h2>
          <p className="lede">{LEARN.intro}</p>
          <div className="jp-steps">
            {LEARN.steps.map((step) => (
              <article className="lattice-card jp-step" key={step.n}>
                <p className="n">{step.n}</p>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="jp-copy">{LEARN.close}</p>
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

      <section className="section" id={REGISTER.id} style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <p className="label">{REGISTER.label}</p>
          <h2>{REGISTER.title}</h2>
          <p className="lede">{REGISTER.intro}</p>
          <RegisterForm />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap jp-narrow">
          <article className="lattice-card">
            <p className="label">{CLOSER.label}</p>
            <h2 style={{ margin: "10px 0 14px" }}>{CLOSER.title}</h2>
            <p>{CLOSER.body}</p>
            <div className="hero-actions">
              <a className="btn" href={`#${REGISTER.id}`}>
                {HERO.cta}
              </a>
            </div>
          </article>
          <p className="jp-source">{DISCLAIMER}</p>
        </div>
      </section>
    </div>
  );
}
