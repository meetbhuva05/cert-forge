import { site } from "@/config/site";

export const absoluteUrl = (path: string) => (site.url ? `${site.url}${path}` : undefined);

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function siteJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.name,
      description: site.description,
      url: absoluteUrl("/"),
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: site.name,
      url: absoluteUrl("/"),
      logo: absoluteUrl("/og/icon-512.png"),
    },
  ];
}

export function articleJsonLd(a: { title: string; description: string; path: string; modified: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    dateModified: a.modified,
    mainEntityOfPage: absoluteUrl(a.path),
    publisher: { "@type": "Organization", name: site.name },
  };
}

export function quizJsonLd(q: { name: string; description: string; path: string; about: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: q.name,
    description: q.description,
    url: absoluteUrl(q.path),
    about: { "@type": "Thing", name: q.about },
    isAccessibleForFree: true,
  };
}
