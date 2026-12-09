import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { data as ai } from "../app/webinar-ai-operator/data.ts";
import { data as brand } from "../app/webinar-best-known-brand/data.ts";
import { easternTimeLabel, webinarBannerVisible, webinarDateLine } from "./webinar-banner.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const AI_DISCLOSURE =
  "It's free and useful, and yes, we'll tell you about what we sell at the end: AI Done, where we set AI up for your business.";
const BRAND_DISCLOSURE =
  "It's free and useful, and yes, we'll tell you about what we sell at the end: Best Known Brand.";
const NO_PROMISE = "Nothing in this session is a promise of income or results.";

test("banner copy is the webinar pages' own disclosure, date, and Eastern time", () => {
  assert.equal(ai.heroLine, AI_DISCLOSURE);
  assert.equal(brand.heroLine, BRAND_DISCLOSURE);
  assert.equal(ai.note.includes(NO_PROMISE), true);
  assert.equal(brand.note.includes(NO_PROMISE), true);
  assert.equal(webinarDateLine(ai.when), "Monday, December 14, 2026");
  assert.equal(webinarDateLine(brand.when), "Monday, December 14, 2026");
  assert.equal(easternTimeLabel(ai.times), "1:00 pm Eastern");
  assert.equal(easternTimeLabel(brand.times), "2:00 pm Eastern");
  assert.equal(ai.seo.path, "/webinar-ai-operator");
  assert.equal(brand.seo.path, "/webinar-best-known-brand");
  assert.equal(brand.seo.endDate, "2026-12-14T14:45:00-05:00");
});

test("banner stays up through the 2 PM session and hides when that session ends", () => {
  const end = brand.seo.endDate;
  assert.equal(webinarBannerVisible(Date.parse("2026-12-09T22:00:00Z"), end), true);
  assert.equal(webinarBannerVisible(Date.parse("2026-12-14T13:00:00-05:00"), end), true);
  assert.equal(webinarBannerVisible(Date.parse("2026-12-14T14:30:00-05:00"), end), true);
  assert.equal(webinarBannerVisible(Date.parse("2026-12-14T14:44:59-05:00"), end), true);
  assert.equal(webinarBannerVisible(Date.parse(end), end), false);
  assert.equal(webinarBannerVisible(Date.parse("2026-12-15T12:00:00-05:00"), end), false);
  assert.equal(webinarBannerVisible(Date.now(), "not-a-date"), false);
});

test("banner source does not add scarcity, a phone number, or an em dash", () => {
  const banner = read("../components/webinar-banner.tsx");
  assert.match(banner, /heroLine/);
  assert.match(banner, /eventTitle/);
  assert.match(banner, /seo\.path/);
  assert.equal(banner.includes("Both are free"), false);
  assert.equal(banner.includes("Limited"), false);
  assert.equal(banner.includes("—"), false);
  assert.equal(banner.includes("–"), false);
  assert.equal(/\d{3}[-.)]\s*\d{3}/.test(banner), false);
  assert.equal(banner.toLowerCase().includes("seat"), false);
});
