import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads/ad-slot";
import { TrackView } from "@/components/analytics/analytics";
import { JsonLd } from "@/components/seo/json-ld";
import { button } from "@/components/ui/button";
import { formatDate, PageHeader } from "@/components/ui/page";
import { certifications, certPath, getCertification } from "@/features/certifications/catalog";
import { articleJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string; guide: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  certifications.flatMap((c) => c.studyGuides.map((g) => ({ slug: c.certification.slug, guide: g.slug })));

async function load(params: Props["params"]) {
  const { slug, guide } = await params;
  const content = getCertification(slug);
  const found = content.studyGuides.find((g) => g.slug === guide);
  if (!found) notFound();
  return { content, guide: found, path: `${certPath(slug)}study-guide/${guide}/` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guide, path } = await load(params);
  return pageMetadata({ title: guide.title, description: guide.description, path, type: "article" });
}

export default async function StudyGuidePage({ params }: Props) {
  const { content, guide, path } = await load(params);
  const { certification: c, domains, questions, studyGuides } = content;
  const base = certPath(c.slug);
  const toc = [
    { id: "objectives", heading: "Learning objectives" },
    ...guide.sections,
    { id: "mistakes", heading: "Common mistakes" },
    { id: "practice", heading: "Related practice" },
    { id: "documentation", heading: "Official documentation" },
  ];
  return (
    <>
      <TrackView event="study_guide_viewed" params={{ guide: guide.slug }} />
      <JsonLd
        data={articleJsonLd({
          title: guide.title,
          description: guide.description,
          path,
          modified: guide.lastReviewed,
        })}
      />
      <PageHeader
        crumbs={[
          { name: c.shortName, path: base },
          { name: "Study guide", path: `${base}study-guide/` },
          { name: guide.title, path },
        ]}
        title={guide.title}
        lead={
          <>
            Last reviewed <time dateTime={guide.lastReviewed}>{formatDate(guide.lastReviewed)}</time>
          </>
        }
      />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[minmax(0,44rem)_1fr]">
        <article className="min-w-0 space-y-10 leading-relaxed">
          <div className="space-y-4 text-lg">
            {guide.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <section id="objectives" className="scroll-mt-24">
            <h2 className="text-xl font-semibold">Learning objectives</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {guide.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </section>
          {guide.sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-xl font-semibold">{s.heading}</h2>
              {s.paragraphs.map((p) => (
                <p key={p} className="mt-3">
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {s.code && (
                <figure className="mt-4">
                  <figcaption className="mb-1.5 text-sm font-semibold">{s.code.caption}</figcaption>
                  <pre
                    tabIndex={0}
                    className="overflow-x-auto rounded-md border border-line bg-subtle p-4 font-mono text-[0.8125rem]"
                  >
                    {s.code.content}
                  </pre>
                </figure>
              )}
              {s.table && (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label={s.table.caption}
                  className="card mt-4 overflow-x-auto"
                >
                  <table className="w-full text-sm">
                    <caption className="p-3 text-left font-semibold">{s.table.caption}</caption>
                    <thead>
                      <tr className="border-y border-line text-left text-muted">
                        {s.table.columns.map((col) => (
                          <th key={col} scope="col" className="p-3 font-medium">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((row) => (
                        <tr key={row[0]} className="border-b border-line align-top last:border-0">
                          {row.map((cell, j) => (
                            <td key={j} className="p-3">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {i === 1 && <AdSlot placement="studyGuide" />}
            </section>
          ))}
          <section id="mistakes" className="scroll-mt-24">
            <h2 className="text-xl font-semibold">Common mistakes</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {guide.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
          <section id="practice" className="scroll-mt-24">
            <h2 className="text-xl font-semibold">Related practice</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {guide.domainIds.map((id) => {
                const count = questions.filter((q) => q.domainId === id).length;
                return (
                  <Link key={id} href={`${base}practice/?domain=${id}`} className={button("secondary")}>
                    {count} questions: {domains.find((d) => d.id === id)?.name.split(/[,&]| and /)[0]}
                  </Link>
                );
              })}
            </div>
          </section>
          <section id="documentation" className="scroll-mt-24">
            <h2 className="text-xl font-semibold">Official documentation</h2>
            <ul className="mt-3 space-y-1.5">
              {guide.references.map((r) => (
                <li key={r.url}>
                  <a
                    className="link inline-flex items-center gap-1"
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {r.title}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold">Related study guides</h2>
            <ul className="mt-3 space-y-1.5">
              {guide.related.map((slug) => (
                <li key={slug}>
                  <Link className="link" href={`${base}study-guide/${slug}/`}>
                    {studyGuides.find((g) => g.slug === slug)?.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
        <aside className="max-lg:order-first">
          <nav aria-label="Table of contents" className="card p-4 lg:sticky lg:top-24">
            <p className="text-sm font-semibold">On this page</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="text-muted hover:text-fg hover:underline">
                    {t.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  );
}
