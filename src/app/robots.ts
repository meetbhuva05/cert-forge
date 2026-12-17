import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export const dynamic = "force-static";

// Private pages use a noindex tag, which crawlers can only see if they are allowed to fetch them.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: site.url ? `${site.url}/sitemap.xml` : undefined };
}
