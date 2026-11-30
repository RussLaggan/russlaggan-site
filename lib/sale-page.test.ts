import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CTA_BY_PATH, SALE, SALE_NAME_BY_PATH, DEFAULT_SALE_PATH, saleReturnPage, saleReturnPath, saleTitle } from "../app/black-friday/copy.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

test("each sale route keeps its own name and the price is not phrased as dollars off", () => {
  assert.equal(SALE_NAME_BY_PATH["/black-friday"], "Black Friday sale");
  assert.equal(SALE_NAME_BY_PATH["/cyber-monday"], "Cyber Monday sale");
  assert.equal(saleTitle("/black-friday"), "Black Friday sale: AI Done");
  assert.equal(saleTitle("/cyber-monday"), "Cyber Monday sale: AI Done");
  assert.equal(DEFAULT_SALE_PATH, "/black-friday");
  assert.equal(CTA_BY_PATH["/black-friday"], "Start for $1,000 today");
  assert.equal(CTA_BY_PATH["/cyber-monday"], "Start for $1,000");
  assert.equal(SALE.cta, "Start for $1,000 today");
  assert.equal(SALE.regular, "$2,500");
  assert.equal(SALE.price, "$1,000");
  assert.equal(SALE.thenPrice, "then $497 a month");
  assert.equal(JSON.stringify(SALE).includes("$1,500"), false);
  assert.equal(JSON.stringify(SALE).includes("$1,500 off"), false);
  assert.equal(JSON.stringify(SALE_NAME_BY_PATH).includes("—"), false);
});

test("sale return path accepts only the two sale pages", () => {
  assert.equal(saleReturnPath("/black-friday"), "/black-friday");
  assert.equal(saleReturnPath("/cyber-monday"), "/cyber-monday");
  assert.equal(saleReturnPath("/cyber-monday/"), "/cyber-monday");
  assert.equal(saleReturnPath("/black-friday/"), "/black-friday");
  assert.equal(saleReturnPath("/ai-done"), null);
  assert.equal(saleReturnPath("https://evil.example/cyber-monday"), null);
  assert.equal(saleReturnPath("//evil.example"), null);
  assert.equal(saleReturnPath("/cyber-monday?x=1"), null);
  assert.equal(saleReturnPath("/cyber-monday/extra"), null);
  assert.equal(saleReturnPath(""), null);
  assert.equal(saleReturnPath(null), null);
  assert.equal(saleReturnPath("/Cyber-Monday"), null);

  assert.equal(saleReturnPage("/cyber-monday", "https://preview.example/black-friday"), "/cyber-monday");
  assert.equal(saleReturnPage("/black-friday", "https://preview.example/cyber-monday"), "/black-friday");
  assert.equal(saleReturnPage("/ai-done", "https://preview.example/cyber-monday"), "/cyber-monday");
  assert.equal(saleReturnPage("", "https://www.russlaggan.com/black-friday"), "/black-friday");
  assert.equal(saleReturnPage("https://evil.example", "https://evil.example/phish"), "/black-friday");
  assert.equal(saleReturnPage(null, "not a url"), "/black-friday");
  assert.equal(saleReturnPage(undefined, undefined), "/black-friday");
});

test("pages, sitemap, and checkout keep both sale routes on the same promo", () => {
  const friday = read("../app/black-friday/page.tsx");
  const monday = read("../app/cyber-monday/page.tsx");
  const shared = read("../app/black-friday/sale-page.tsx");
  const checkout = read("../app/ai-done/checkout.tsx");
  const route = read("../app/api/bkb-checkout/route.ts");
  const sitemap = read("../app/sitemap.ts");

  assert.equal(friday.includes('saleMetadata("/black-friday")'), true);
  assert.equal(friday.includes('path="/black-friday"'), true);
  assert.equal(friday.includes("/cyber-monday"), false);
  assert.equal(monday.includes('saleMetadata("/cyber-monday")'), true);
  assert.equal(monday.includes('path="/cyber-monday"'), true);

  assert.equal(shared.includes("saleTitle(path)"), true);
  assert.equal(shared.includes("${site.url}${path}"), true);
  assert.equal(shared.includes("SALE_NAME_BY_PATH[path]"), true);
  assert.equal(shared.includes("CTA_BY_PATH[path]"), true);
  assert.equal(shared.includes("SALE.cta"), false);
  assert.equal(shared.includes('plan="partnership"'), true);
  assert.equal(shared.includes('promo="bf"'), true);
  assert.equal(shared.includes("from={path}"), true);
  assert.equal(shared.includes('action="/api/bkb-checkout"'), false);
  assert.equal(shared.includes("$1,500 off"), false);
  assert.equal(shared.includes("$1,500"), false);

  assert.equal(checkout.includes('name="plan"'), true);
  assert.equal(checkout.includes('name="promo"'), true);
  assert.equal(checkout.includes('name="from"'), true);
  assert.equal(checkout.includes('action="/api/bkb-checkout"'), true);

  assert.equal(route.includes('const SALE_PROMO_PARAM = "bf"'), true);
  assert.equal(route.includes('const SALE_PROMOTION_CODE = "promo_1UfR7SKFIl1mC1gN3uKuMSa3"'), true);
  assert.equal(route.includes("saleReturnPage(from, request.headers.get(\"referer\"))"), true);
  assert.equal(route.includes("SALE_PAGE"), false);
  assert.equal(route.includes("$1,500"), false);
  assert.equal(route.includes('mode: "payment"'), true);

  assert.equal(sitemap.includes('"/black-friday"'), true);
  assert.equal(sitemap.includes('"/cyber-monday"'), true);
});
