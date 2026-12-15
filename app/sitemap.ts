import type { MetadataRoute } from "next";
import { site } from "@/site";

const paths = [
  "/",
  "/about",
  "/ai-done",
  "/articles",
  "/attraction-advantage",
  "/author",
  "/black-friday",
  "/coaching",
  "/coffee-mug-test",
  "/consulting",
  "/cookies",
  "/cyber-monday",
  "/jellyfish-method",
  "/jumpstart",
  "/legacy",
  "/podcast",
  "/privacy",
  "/points",
  "/real-estate",
  "/refunds",
  "/speaking",
  "/sphere",
  "/sphere-and-lead-generation",
  "/terms",
  "/three-recipes",
  "/trainer",
  "/webinar-ai-operator",
  "/webinar-best-known-brand",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: path === "/" ? `${site.url}/` : `${site.url}${path}`,
  }));
}
