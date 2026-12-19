"use client";

import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  const hideTrademark = pathname === "/stop-chasing";

  return (
    <footer className="foot"><div className="wrap"><div className="foot-card"><h2>Stop chasing. Start <em>attracting.</em></h2><p>Most people feel like they are chasing business all the time. Change the actions, and people come to you instead of you chasing them.</p><div style={{marginTop: '22px'}}><a className="btn" href="#contact">Contact Russ</a></div></div><div className="cols"><div><p className="wordmark" style={{color: '#fff'}}><span>russ</span>laggan</p></div><nav aria-label="Navigate"><h3>Navigate</h3><a href="/speaking">Speaker</a><a href="/author">Author</a><a href="/coaching">Coach</a><a href="/trainer">Trainer</a><a href="/consulting">Consulting</a><a href="/ai-done">AI Done</a><a href="/sphere">Sphere</a><a href="/about">About</a><a href="/real-estate">Real estate</a></nav><nav aria-label="Resources"><h3>Resources</h3><a href="https://www.amazon.com/Be-Followable-Russ-Laggan/dp/B0F716F6W9">Be Followable</a><a href="/stop-chasing">Free training</a><a href="/articles">Articles</a><a href="/points">30 Points</a></nav><nav aria-label="Connect"><h3>Connect</h3><a href="https://www.youtube.com/@russlagganvest" target="_blank" rel="noreferrer">YouTube</a><a href="/podcast">The Russ Laggan Podcast</a><a href="https://instagram.com/russ_laggan">Instagram</a><a href="#contact">Contact</a></nav></div><nav className="legal-links" aria-label="Legal"><a href="/privacy">Privacy Policy</a><a href="/cookies">Cookie Policy</a><a href="/terms">Terms of Service</a><a href="/refunds">Refund &amp; Cancellation</a><a href="/do-not-sell" data-cc="show-preferencesModal">Do Not Sell or Share My Personal Information</a><a href="/cookies" data-cc="show-preferencesModal">Cookie preferences</a></nav><p className="legal">© 2026 Russ Laggan. {hideTrademark ? null : "Spheramid System is a trademark. "}Powered by <a href="https://bestknownbrand.com">Best Known Brand</a>.</p></div></footer>
  );
}
