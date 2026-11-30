import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ELITE, OPTIONS, PARTNERSHIP } from "../app/ai-done/copy.ts";
import { NEEDS_RUSS_OK, showNeedsRussOk } from "../app/ai-done/needs-russ-ok.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("needs russ ok block is hidden when VERCEL_ENV is production", () => {
  assert.equal(showNeedsRussOk("production"), false);
  assert.equal(showNeedsRussOk("preview"), true);
  assert.equal(showNeedsRussOk("development"), true);
  assert.equal(showNeedsRussOk(undefined), true);
  assert.equal(showNeedsRussOk(""), true);

  const gate = read("../app/ai-done/needs-russ-ok.ts");
  assert.equal(gate.includes('env !== "production"'), true);
  assert.equal(gate.includes("process.env.VERCEL_ENV"), true);

  const view = read("../app/ai-done/view.tsx");
  assert.equal(view.includes("showNeedsRussOk() ? <NeedsRussOk /> : null"), true);
  assert.equal(view.includes("NEEDS RUSS OK"), false);
});

test("elite card is apply-only and does not publish the open caps", () => {
  assert.equal(ELITE.id, "elite");
  assert.equal(ELITE.name, "AI Operator Elite");
  assert.equal(ELITE.price, "$2,000");
  assert.equal(ELITE.priceCaption, "a month, all-in.");
  assert.equal(ELITE.cta, "Apply / book a call");
  assert.equal(ELITE.interest, "AI Done");
  assert.equal(ELITE.terms.includes("The $497 monthly fee is not added on top"), true);
  assert.equal(OPTIONS.intro.endsWith("AI Operator Elite is $2,000 a month, all-in, by application."), true);
  assert.equal(PARTNERSHIP.cta, "Start the 12-month partnership");
  assert.equal(PARTNERSHIP.terms.includes("$497"), true);

  const copy = read("../app/ai-done/copy.ts");
  assert.equal(copy.includes("within 1 business day"), false);
  assert.equal(copy.includes("3-month minimum"), false);
  assert.equal(copy.includes("12 team production hours"), false);
  assert.equal(copy.includes("$1,500"), false);
  assert.equal(copy.includes("$1,500 off"), false);
  assert.equal(copy.includes("plan=elite"), false);
  assert.equal(copy.includes("—"), false);
  assert.equal(copy.includes("–"), false);

  const view = read("../app/ai-done/view.tsx");
  const buildoutAt = view.indexOf("id={BUILDOUT.id}");
  const eliteAt = view.indexOf('id="elite"');
  assert.equal(buildoutAt > 0 && eliteAt > buildoutAt, true);
  assert.equal(view.includes('className="bkb-plan is-primary" id={PARTNERSHIP.id}'), true);
  assert.equal(view.includes('id="elite"'), true);
  assert.equal(view.includes("is-primary") && view.indexOf("is-primary") < eliteAt, true);
  assert.equal(view.slice(eliteAt).includes("is-primary"), false);
  assert.equal(view.includes('href="#contact" data-interest="AI Done"'), true);
  assert.equal(view.includes('plan="elite"'), false);
  assert.equal(view.includes("bkb-buy"), false);
  assert.equal((view.match(/plan="partnership"/g) || []).length, 1);
  assert.equal((view.match(/plan="buildout"/g) || []).length, 3);
});

test("needs russ ok notes hold the caps and the wording options", () => {
  const notes = read("../app/ai-done/needs-russ-ok.ts");
  assert.equal(NEEDS_RUSS_OK.label, "NEEDS RUSS OK");
  assert.equal(NEEDS_RUSS_OK.liveLine, "ongoing maintenance, additional training, updates, and troubleshooting");
  assert.equal(NEEDS_RUSS_OK.caps.some((item) => item.includes("12 team production hours")), true);
  assert.equal(NEEDS_RUSS_OK.caps.some((item) => item.includes("3-month minimum")), true);
  assert.equal(NEEDS_RUSS_OK.caps.some((item) => item.includes("within 1 business day")), true);
  assert.equal(NEEDS_RUSS_OK.options.map((option) => option.id).join(""), "ABC");
  assert.equal(NEEDS_RUSS_OK.options[0].heading.includes("recommended"), true);
  assert.equal(notes.includes("$1,500 off"), false);
  assert.equal(notes.includes("—"), false);
  assert.equal(notes.includes("–"), false);
  assert.equal(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(notes), false);

  const checkout = read("../app/api/bkb-checkout/route.ts");
  assert.equal(checkout.includes("elite"), false);
  const monday = read("../app/cyber-monday/page.tsx");
  assert.equal(monday.includes("AI Operator Elite"), false);
  const contact = read("../components/contact.tsx");
  assert.equal(
    contact.includes(
      "The 1-month buildout is $4,500, paid once. Or choose the 12-month partnership: $2,500 setup today, then $497 a month for 12 months starting next month.",
    ),
    true,
  );
});
