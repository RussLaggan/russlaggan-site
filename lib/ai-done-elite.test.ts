import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CHECKOUT_COPY, ELITE, OPTIONS, PARTNERSHIP, THANK_YOU } from "../app/ai-done/copy.ts";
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

test("operator elite card is apply-only at $997 and does not publish the open caps", () => {
  assert.equal(ELITE.id, "elite");
  assert.equal(ELITE.name, "Operator Elite");
  assert.equal(ELITE.price, "$997");
  assert.equal(ELITE.priceCaption, "a month, all-in.");
  assert.equal(ELITE.cta, "Apply / book a call");
  assert.equal(ELITE.interest, "AI Done");
  assert.equal(ELITE.allIn.includes("$997 a month, all-in"), true);
  assert.equal(ELITE.allIn.includes("The $497 a month AI Operator fee is not added on top"), true);
  assert.equal(ELITE.terms.includes("The $497 a month AI Operator fee is not added on top"), true);
  assert.equal(
    OPTIONS.intro.endsWith(
      "Operator Elite is $997 a month, all-in, by application. The $497 a month AI Operator fee is not added on top.",
    ),
    true,
  );
  assert.equal(PARTNERSHIP.thenPrice, "then AI Operator, $497 a month");
  assert.equal(PARTNERSHIP.terms.includes("AI Operator at $497 a month"), true);
  assert.equal(PARTNERSHIP.cta, "Start the 12-month partnership");

  const copy = read("../app/ai-done/copy.ts");
  assert.equal(copy.includes("within 1 business day"), false);
  assert.equal(copy.includes("3-month minimum"), false);
  assert.equal(copy.includes("12 team production hours"), false);
  assert.equal(copy.includes("$1,500"), false);
  assert.equal(copy.includes("$1,500 off"), false);
  assert.equal(copy.includes("$500"), false);
  assert.equal(copy.includes("$2,000"), false);
  assert.equal(copy.includes("$1,000 a month"), false);
  assert.equal(copy.includes("plan=elite"), false);
  assert.equal(copy.includes("AI Operator Elite"), false);
  assert.equal(copy.includes("—"), false);
  assert.equal(copy.includes("–"), false);
  assert.equal(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(copy), false);

  const steps = copy.slice(copy.indexOf("export const STEPS"), copy.indexOf("export const AUDIENCE"));
  assert.equal(steps.includes("Operator Elite is $997 a month, all-in"), true);
  assert.equal(steps.includes("The $497 a month AI Operator fee is not added on top"), true);
  const faq = copy.slice(copy.indexOf("export const faq"), copy.indexOf("export const CLOSER"));
  assert.equal(faq.includes("Operator Elite is $997 a month, all-in"), true);
  assert.equal(faq.includes("The $497 a month AI Operator fee is not added on top"), true);
  const page = read("../app/ai-done/page.tsx");
  assert.equal(page.includes('price: "997"'), true);
  assert.equal(page.includes('price: "1000"'), false);
  assert.equal(page.includes("$1,000"), false);
  assert.equal(page.includes("$500"), false);

  const view = read("../app/ai-done/view.tsx");
  const buildoutAt = view.indexOf("id={BUILDOUT.id}");
  const eliteAt = view.indexOf('id="elite"');
  assert.equal(buildoutAt > 0 && eliteAt > buildoutAt, true);
  assert.equal(view.includes('className="bkb-plan is-primary" id={PARTNERSHIP.id}'), true);
  assert.equal(view.includes('id="elite"'), true);
  assert.equal(view.includes("is-primary") && view.indexOf("is-primary") < eliteAt, true);
  assert.equal(view.slice(eliteAt).includes("is-primary"), false);
  assert.equal(view.includes('href="#contact" data-interest="AI Done"'), true);
  assert.equal(view.includes("{ELITE.allIn}"), true);
  assert.equal(view.includes('plan="elite"'), false);
  assert.equal(view.includes("bkb-buy"), false);
  assert.equal((view.match(/plan="partnership"/g) || []).length, 1);
  assert.equal((view.match(/plan="buildout"/g) || []).length, 3);
});

test("preview notes hold the caps and the wording options at the final prices", () => {
  const notes = read("../app/ai-done/needs-russ-ok.ts");
  const block = read("../app/ai-done/needs-russ-ok-block.tsx");
  assert.equal(NEEDS_RUSS_OK.label, "NEEDS RUSS OK");
  assert.equal(NEEDS_RUSS_OK.liveLine, "ongoing maintenance, additional training, updates, and troubleshooting");
  assert.equal(notes.includes("stripe"), false);
  assert.equal(notes.includes("$500"), false);
  assert.equal(notes.includes("$1,000"), false);
  assert.equal(notes.includes("$2,000"), false);
  assert.equal(notes.includes("price_1Ubn9NKFIl1mC1gN2MjMJYND"), false);
  assert.equal(notes.includes("Do not merge while the page says"), false);
  assert.equal(block.includes("stripeTitle"), false);
  assert.equal(notes.includes("$497"), true);
  assert.equal(notes.includes("$997"), true);
  assert.equal(NEEDS_RUSS_OK.caps.some((item) => item.includes("12 team production hours")), true);
  assert.equal(NEEDS_RUSS_OK.caps.some((item) => item.includes("3-month minimum")), true);
  assert.equal(NEEDS_RUSS_OK.caps.some((item) => item.includes("within 1 business day")), true);
  assert.equal(NEEDS_RUSS_OK.options.map((option) => option.id).join(""), "ABC");
  assert.equal(NEEDS_RUSS_OK.options[0].heading.includes("recommended"), true);
  assert.equal(notes.includes("$1,500 off"), false);
  assert.equal(notes.includes("—"), false);
  assert.equal(notes.includes("–"), false);
  assert.equal(/\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(notes), false);

  assert.equal(
    CHECKOUT_COPY.partnership.submit,
    "$2,500 setup today, then $497/month for 12 months starting next month.",
  );
  assert.equal(CHECKOUT_COPY.buildout.trackSubmit.includes("$497/month"), true);
  assert.equal(THANK_YOU.partnership.includes("$497"), true);
  assert.equal(THANK_YOU.partnership.includes("AI Operator"), true);
  assert.equal(THANK_YOU.founder.includes("$497"), true);

  const checkout = read("../app/api/bkb-checkout/route.ts");
  assert.equal(checkout.includes("elite"), false);
  assert.equal(checkout.includes("Operator Elite"), false);
  const monday = read("../app/cyber-monday/page.tsx");
  const friday = read("../app/black-friday/copy.ts");
  assert.equal(monday.includes("Operator Elite"), false);
  assert.equal(friday.includes("Operator Elite"), false);
  assert.equal(friday.includes("$497"), true);
  const contact = read("../components/contact.tsx");
  assert.equal(
    contact.includes(
      "The 1-month buildout is $4,500, paid once. Or choose the 12-month partnership: $2,500 setup today, then $497 a month for 12 months starting next month.",
    ),
    true,
  );
});
