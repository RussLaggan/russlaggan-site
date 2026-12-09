import { data as ai } from "@/app/webinar-ai-operator/data";
import { data as brand } from "@/app/webinar-best-known-brand/data";
import { easternTimeLabel, webinarBannerVisible, webinarDateLine } from "@/lib/webinar-banner";
import "./webinar-banner.css";

const NO_PROMISE = "Nothing in this session is a promise of income or results.";

/** Same labels as the header webinar menu, so each link carries the date and ET time. */
const SESSIONS = [
  { data: ai, cta: "AI Done: Dec 14, 1 PM ET" },
  { data: brand, cta: "Best Known Brand: Dec 14, 2 PM ET" },
] as const;

export function WebinarBanner() {
  if (!webinarBannerVisible(Date.now(), brand.seo.endDate)) return null;

  const dateLine = webinarDateLine(ai.when);
  const showDisclaimer = ai.note.includes(NO_PROMISE) && brand.note.includes(NO_PROMISE);

  return (
    <section className="webinar-banner" aria-labelledby="webinar-banner-title">
      <div className="wrap">
        <p className="label">Free live webinar</p>
        <h2 id="webinar-banner-title">{dateLine}</h2>
        <div className="webinar-banner-grid">
          {SESSIONS.map(({ data, cta }) => (
            <article className="webinar-banner-card" key={data.id}>
              <h3>{data.eventTitle}</h3>
              <p className="webinar-banner-time">{easternTimeLabel(data.times)}</p>
              <p className="webinar-banner-disclosure">{data.heroLine}</p>
              <a className="btn" href={data.seo.path}>
                {cta}
              </a>
            </article>
          ))}
        </div>
        {showDisclaimer ? <p className="webinar-banner-note">{NO_PROMISE}</p> : null}
      </div>
    </section>
  );
}
