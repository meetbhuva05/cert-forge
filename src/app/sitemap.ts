import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { certifications, certPath, examPath } from "@/data/certifications/registry";

export const dynamic = "force-static";

/** Canonical, published, indexable URLs only. Sessions, results and the dashboard are excluded. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.url) return [];
  const entry = (path: string, lastModified?: string) => ({ url: `${site.url}${path}`, lastModified });
  return [
    ...[
      "/",
      "/certifications/",
      "/mock-exams/",
      "/practice-questions/",
      "/study-guides/",
      "/about/",
      "/contact/",
      "/privacy-policy/",
      "/terms/",
      "/disclaimer/",
      "/editorial-policy/",
      "/corrections/",
    ].map((p) => entry(p)),
    ...certifications
      .filter((c) => c.ready)
      .flatMap(({ certification: c, exams, studyGuides }) => [
        entry(certPath(c.slug), c.contentUpdated),
        entry(`${certPath(c.slug)}mock-exams/`, c.contentUpdated),
        entry(`${certPath(c.slug)}practice/`, c.contentUpdated),
        entry(`${certPath(c.slug)}study-guide/`, c.contentUpdated),
        ...exams.map((e) => entry(examPath(c.slug, e.id), e.updated)),
        ...studyGuides.map((g) => entry(`${certPath(c.slug)}study-guide/${g.slug}/`, g.lastReviewed)),
      ]),
  ];
}
