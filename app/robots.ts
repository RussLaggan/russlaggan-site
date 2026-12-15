import type { MetadataRoute } from "next";
import { site } from "@/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/coachingquiz", "/thank-you", "/ai-done/founder", "/sphere/thank-you"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
