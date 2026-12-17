import type { Metadata } from "next";
import { site } from "@/config/site";

interface PageMeta {
  title: string;
  description: string;
  /** Path with trailing slash, matching the static export. */
  path: string;
  image?: string;
  index?: boolean;
  type?: "website" | "article";
}

export function pageMetadata({
  title,
  description,
  path,
  image = "/og/default.png",
  index = true,
  type = "website",
}: PageMeta): Metadata {
  const fullTitle = `${title} | ${site.name}`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: site.url && index ? { canonical: path } : undefined,
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      type,
      siteName: site.name,
      url: site.url ? path : undefined,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}
