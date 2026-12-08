import { hosts } from "./hosts";
import { RegisterForm } from "./register-form";
import { SEAT_CAP, type WebinarData } from "./types";

function CheckIcon() {
  return (
    <svg className="wb-check" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

function Offer({ data }: { data: WebinarData }) {
  if (data.id === "ai-operator") {
    return (
      <article className="lattice-card wb-offer">
        <p className="label">AI Done</p>
        <h3>Want AI that actually works for your business?</h3>
        <p>AI Done is a done-for-you AI setup for real estate agents and local business owners, built by Russ and Brett.</p>
        <p className="wb-cta">
          <a className="btn" href="#contact" data-interest="AI Done">
            Ask about AI Done
          </a>
        </p>
      </article>
    );
  }

  return (
    <article className="lattice-card wb-offer">
      <h3>Best Known Brand</h3>
      <p>We make your business the best known brand in your local market, so prospects come to you. We only take one client per market.</p>
      <p className="wb-cta">
        <a className="btn" href="#contact">
          Ask about Best Known Brand
        </a>
      </p>
    </article>
  );
}

function Bridge({ data }: { data: WebinarData }) {
  const { bridge } = data;
  return (
    <article className={bridge.button ? "lattice-card wb-bridge" : "lattice-card wb-bridge wb-bridge-quiet"}>
      <h3>{bridge.heading}</h3>
      <p>{bridge.body}</p>
      <p className="wb-cta">
        {bridge.button ? (
          <a className="btn" href={bridge.href}>
            {bridge.cta}
          </a>
        ) : (
          <a className="wb-bridge-link" href={bridge.href}>
            {bridge.cta}
          </a>
        )}
      </p>
    </article>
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
          <p className="wb-seats wb-seats-hero">Limited to {SEAT_CAP} seats</p>
        </div>
      </section>
      <div className="wrap wb-main">
        <p className="wb-position">{data.positioning}</p>
        <p className="wb-early">
          <a className="btn" href="#register">
            Save my seat
          </a>
          <span className="wb-seats">Limited to {SEAT_CAP} seats</span>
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

        <h2>The 10 problems we'll talk about</h2>
        <ol className="wb-learn">
          {data.learn.map((item, index) => (
            <li key={item}>
              <CheckIcon />
              <span>
                {index + 1}. {item}
              </span>
            </li>
          ))}
        </ol>

        <Offer data={data} />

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
        <p className="wb-seats">Limited to {SEAT_CAP} seats</p>
        <RegisterForm data={data} />
        <Bridge data={data} />

        <p className="wb-note">Free to attend. Nothing in this training is a promise of income or results.</p>
      </div>
    </div>
  );
}
