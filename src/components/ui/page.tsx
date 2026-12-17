import Link from "next/link";
import type { ReactNode } from "react";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";

export interface Crumb {
  name: string;
  path: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const trail = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {trail.map((crumb, i) => (
            <li key={crumb.path} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === trail.length - 1 ? (
                <span aria-current="page">{crumb.name}</span>
              ) : (
                <Link href={crumb.path} className="hover:text-fg hover:underline">
                  {crumb.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(trail)} />
    </>
  );
}

export function PageHeader({
  crumbs,
  title,
  lead,
  children,
}: {
  crumbs?: Crumb[];
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="container-page py-8 sm:py-10">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1 className="mt-3 max-w-3xl text-2xl font-semibold sm:text-3xl">{title}</h1>
        {lead && <p className="mt-3 max-w-2xl leading-relaxed text-muted">{lead}</p>}
        {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="card divide-y divide-line">
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-4">
          <summary className="font-medium">{item.q}</summary>
          <p className="mt-2 leading-relaxed text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
