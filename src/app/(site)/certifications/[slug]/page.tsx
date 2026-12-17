import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { TrackView } from "@/components/analytics/analytics";
import { button } from "@/components/ui/button";
import { Faq, formatDate, PageHeader } from "@/components/ui/page";
import { site } from "@/config/site";
import type { CertificationContent } from "@/data/certifications/registry";
import { certifications, certPath, getCertification } from "@/features/certifications/catalog";
import { DomainTable, GuideList } from "@/features/certifications/sections";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => certifications.map((c) => ({ slug: c.certification.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { certification: c, ready } = getCertification((await params).slug);
  return pageMetadata({
    index: ready,
    title: `${c.name} (${c.code}) preparation`,
    description: `Free ${c.code} preparation: verified exam format, domain weights, practice questions and study guides on ${c.focus}.`,
    path: certPath(c.slug),
  });
}

function documentation({ questions, studyGuides }: CertificationContent) {
  const all = [...questions, ...studyGuides].flatMap((item) => item.references);
  return [...new Map(all.map((r) => [r.url, r])).values()].sort((a, b) => a.title.localeCompare(b.title));
}

export default async function CertificationPage({ params }: Props) {
  const content = getCertification((await params).slug);
  const { certification: c, exams } = content;
  const base = certPath(c.slug);
  const f = c.examFacts;
  const facts: [string, string][] = [
    ["Items", f.scoredCount ? `${f.questionCount} (${f.scoredCount} scored)` : String(f.questionCount)],
    ["Duration", `${f.durationMinutes} minutes`],
    ["Question types", f.format],
    ["Delivery", f.delivery],
    ["Passing score", f.passingScore],
    ["Exam fee", f.fee],
    ["Validity", f.validity],
    ["Prerequisites", f.prerequisites],
  ];
  return (
    <>
      <TrackView event="certification_viewed" params={{ certification: c.id }} />
      <PageHeader
        crumbs={[
          { name: "Certifications", path: "/certifications/" },
          { name: c.shortName, path: base },
        ]}
        title={`${c.name} (${c.code})`}
        lead={c.summary}
      >
        <Link href={`${base}mock-exams/`} className={button("primary")}>
          View mock exams
        </Link>
        <Link href={`${base}practice/`} className={button("secondary")}>
          Practice questions
        </Link>
        <Link href={`${base}study-guide/`} className={button("ghost")}>
          Study guides
        </Link>
      </PageHeader>

      <div className="container-page space-y-14 py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="text-xl font-semibold">Overview</h2>
            {c.overview.map((p) => (
              <p key={p} className="mt-3 leading-relaxed">
                {p}
              </p>
            ))}
          </section>
          <section>
            <h2 className="text-xl font-semibold">Who should prepare</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
              {c.audience.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>
        </div>

        <section>
          <h2 className="text-xl font-semibold">Exam format</h2>
          <p className="mt-2 text-sm text-muted">
            From the official exam guide, version {f.guideVersion}, effective {formatDate(f.guideEffective)}.
            Last verified {formatDate(c.lastVerified)}. Anthropic may change these details.
          </p>
          <dl className="card mt-4 grid gap-px overflow-hidden bg-line sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k} className="bg-surface p-4">
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="mt-1 text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-4 space-y-1.5 text-sm">
            {c.officialLinks.map((l) => (
              <li key={l.url}>
                <a
                  className="link inline-flex items-center gap-1"
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {l.title}
                  <ExternalLink aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Domains and weightage</h2>
          <div className="mt-4">
            <DomainTable content={content} />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Available mock exams</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {exams.map((e) => (
              <li key={e.id} className="card card-hover flex flex-col p-5">
                <h3 className="font-semibold">{e.title}</h3>
                <p className="mt-1 text-sm text-muted">
                  {e.questionCount} questions · {e.durationMinutes} minutes
                </p>
                <div className="mt-auto flex flex-wrap gap-3 pt-4">
                  {/* Plain anchor: a full page load keeps third-party scripts out of the exam. */}
                  <a href={`${base}mock-exams/${e.id}/session/`} className={button("primary", "sm")}>
                    Start exam<span className="sr-only">: {e.title}</span>
                  </a>
                  <Link href={`${base}mock-exams/${e.id}/`} className={button("secondary", "sm")}>
                    Details<span className="sr-only"> for {e.title}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          {exams.length === 0 && (
            <p className="mt-3 text-muted">
              No mock exam is published for {c.code} yet. Practice mode uses the questions available so far.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-xl font-semibold">Study guides</h2>
          <div className="mt-4">
            <GuideList content={content} />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Official documentation used</h2>
          <p className="mt-2 text-sm text-muted">
            Product documentation cited by the questions and study guides for this certification.
          </p>
          <ul className="mt-4 grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2">
            {documentation(content).map((r) => (
              <li key={r.url}>
                <a className="link" href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Preparation roadmap</h2>
          <ol className="mt-4 space-y-4 border-l border-line pl-6">
            {c.roadmap.map((r, i) => (
              <li key={r.title}>
                <h3 className="font-semibold">
                  {i + 1}. {r.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{r.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-xl font-semibold">Frequently asked questions</h2>
          <div className="mt-4">
            <Faq items={c.faqs} />
          </div>
        </section>

        <aside className="card bg-subtle p-5 text-sm leading-relaxed">
          <p>{site.disclaimer}</p>
          <p className="mt-2 text-muted">Last verified and updated {formatDate(c.lastVerified)}.</p>
        </aside>
      </div>
    </>
  );
}
