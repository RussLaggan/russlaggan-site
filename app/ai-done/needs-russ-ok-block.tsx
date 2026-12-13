import { Anton } from "next/font/google";
import { NEEDS_RUSS_OK } from "./needs-russ-ok";

const anton = Anton({ weight: "400", subsets: ["latin"], display: "swap" });

export function NeedsRussOk() {
  return (
    <aside className="bkb-russ-ok" id="needs-russ-ok" aria-label={NEEDS_RUSS_OK.label}>
      <h2 className={anton.className}>{NEEDS_RUSS_OK.label}</h2>
      <p>{NEEDS_RUSS_OK.intro}</p>

      <h3>{NEEDS_RUSS_OK.stripeTitle}</h3>
      <p>{NEEDS_RUSS_OK.stripeIntro}</p>
      <ul>
        {NEEDS_RUSS_OK.stripe.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h3>{NEEDS_RUSS_OK.capsTitle}</h3>
      <ul>
        {NEEDS_RUSS_OK.caps.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h3>{NEEDS_RUSS_OK.wordingTitle}</h3>
      <p>{NEEDS_RUSS_OK.wordingIntro}</p>
      <p className="bkb-russ-ok-live">{NEEDS_RUSS_OK.liveLine}</p>
      <ul>
        {NEEDS_RUSS_OK.liveAppearances.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {NEEDS_RUSS_OK.options.map((option) => (
        <div
          key={option.id}
          className={option.id === "A" ? "bkb-russ-ok-option is-recommended" : "bkb-russ-ok-option"}
        >
          <h3>{option.heading}</h3>
          <p>{option.body}</p>
        </div>
      ))}
      <p>{NEEDS_RUSS_OK.trackConflict}</p>

      <h3>{NEEDS_RUSS_OK.openTitle}</h3>
      <ul>
        {NEEDS_RUSS_OK.open.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </aside>
  );
}
