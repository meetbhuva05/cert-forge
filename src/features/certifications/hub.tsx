import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/page";
import { certifications, type CertificationContent } from "@/data/certifications/registry";

/** Cross-certification index pages (mock exams, practice, study guides). */
export function Hub({
  title,
  path,
  lead,
  children,
}: {
  title: string;
  path: string;
  lead: string;
  children: (content: CertificationContent) => ReactNode;
}) {
  return (
    <>
      <PageHeader crumbs={[{ name: title, path }]} title={title} lead={lead} />
      <div className="container-page space-y-12 py-10">
        {certifications.map((c) => (
          <section key={c.certification.id}>
            <h2 className="mb-4 text-xl font-semibold">
              <Link
                href={`/certifications/${c.certification.slug}/`}
                className="hover:text-accent hover:underline"
              >
                {c.certification.name}
              </Link>
            </h2>
            {children(c)}
          </section>
        ))}
      </div>
    </>
  );
}
