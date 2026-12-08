import { hosts } from "./hosts";
import { RegisterForm } from "./register-form";
import type { WebinarData } from "./types";

function CheckIcon() {
  return (
    <svg className="wb-check" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

function OperatorOffer() {
  return (
    <section>
      <article className="lattice-card">
        <p className="label">AI Operator</p>
        <h3>Want us to coach you through it?</h3>
        <p>
          AI Operator is our AI coaching and consulting package. We work with you to put AI to work in your business, step by step.
        </p>
        <p className="wb-cta">
          <a className="btn" href="#contact" data-interest="AI Done">
            Ask about AI Operator
          </a>
        </p>
      </article>
    </section>
  );
}

function BrandOffer({ data }: { data: WebinarData }) {
  return (
    <>
      <div className="wb-systems">
        {data.systems?.map((system) => (
          <article className="lattice-card" key={system.name}>
            <h3>{system.name}</h3>
            <p>{system.goal}</p>
          </article>
        ))}
      </div>
      <div className="wb-offers">
        <article className="lattice-card">
          <span className="wb-badge">Recommended</span>
          <h3>Best Known Brand</h3>
          <p>
            A six-month program. Includes Signature Brand, plus the five systems. One client per category per market. We host the site during the program. After the sixth payment, it transfers to you.
          </p>
          <p className="wb-cta">
            <a className="btn" href="#contact">
              Ask about Best Known Brand
            </a>
          </p>
        </article>
        <article className="lattice-card wb-offer-quiet">
          <h3>Signature Brand</h3>
          <p>AI setup and training plus two websites. No market exclusivity.</p>
          <p className="wb-cta">
            <a className="btn ghost" href="#contact">
              Ask about Signature Brand
            </a>
          </p>
        </article>
      </div>
    </>
  );
}

export function WebinarPage({ data }: { data: WebinarData }) {
  return (
    <div className="field wb-page">
      <section className="wb-hero">
        <div className="wrap">
          <p className="wb-crumbs">
            <a href="/">Home</a>
            <span aria-hidden="true">{" > "}</span>
            <span>{data.crumb}</span>
          </p>
          <p className="label">Free live webinar</p>
          <h1>
            {data.titleLead}
            <em>{data.titleEm}</em>
            {data.titleTail}
          </h1>
          <p className="lede">{data.subtitle}</p>
        </div>
      </section>
      <div className="wrap wb-main">
        <p className="wb-position">{data.positioning}</p>
        <p className="wb-early">
          <a className="btn" href="#register">
            Save my seat
          </a>
        </p>

        <h2>Your hosts</h2>
        <div className="wb-hosts">
          {hosts.map((host) => (
            <article className="lattice-card wb-host" key={host.name}>
              <div className="wb-host-top">
                <img className="wb-face" src={host.photo} alt={host.name} />
                <div>
                  <h3>{host.name}</h3>
                  <p className="wb-role">{host.role}</p>
                </div>
              </div>
              <p className="bio">{host.bio}</p>
            </article>
          ))}
        </div>

        <h2>What you will learn</h2>
        <ul className="wb-learn">
          {data.learn.map((item) => (
            <li key={item}>
              <CheckIcon />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {data.id === "ai-operator" ? <OperatorOffer /> : <BrandOffer data={data} />}

        <h2>When</h2>
        <p className="wb-when">{data.when}</p>
        <div className="wb-times">
          {data.times.map((slot) => (
            <article className="lattice-card wb-time" key={slot.zone}>
              <p className="label">{slot.zone}</p>
              <strong>{slot.time}</strong>
            </article>
          ))}
        </div>
        <p className="wb-live">
          <strong>Live only. Not recorded.</strong> There is no replay, so save your seat now and put it on your calendar.
        </p>

        <h2 id="register">Register</h2>
        <RegisterForm data={data} />

        <p className="wb-note">Free to attend. Nothing in this training is a promise of income or results.</p>
      </div>
    </div>
  );
}
