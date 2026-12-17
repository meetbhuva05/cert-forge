import Link from "next/link";
import { button } from "@/components/ui/button";
import { formatDate } from "@/components/ui/page";
import { certPath, type CertificationContent } from "@/data/certifications/registry";

/** Every figure here is computed from published data. */
export function CertificationCard({
  content,
  heading: Heading = "h3",
}: {
  content: CertificationContent;
  heading?: "h2" | "h3";
}) {
  const { certification: c, exams, questions } = content;
  const facts: [string, string][] = [
    ["Mock exams", String(exams.length)],
    ["Published questions", String(questions.length)],
    [
      "Official exam format",
      `${c.examFacts.questionCount} questions, ${c.examFacts.durationMinutes} minutes`,
    ],
    ["Practice mode", questions.length ? "Available" : "Not yet"],
    ["Content reviewed", formatDate(c.contentUpdated)],
  ];
  return (
    <article className="card card-hover p-5 sm:p-6">
      <p className="chip chip-accent">
        {c.provider} · {c.code}
      </p>
      <Heading className="mt-3 text-xl font-semibold">{c.name}</Heading>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{c.summary}</p>
      <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-5">
        {facts.map(([k, v]) => (
          <div key={k} className="rounded-lg bg-subtle px-3 py-2.5">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="mt-0.5 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <Link href={certPath(c.slug)} className={button("primary", "md", "mt-6")}>
        Start preparation<span className="sr-only"> for {c.name}</span>
      </Link>
    </article>
  );
}

export function GuideList({ content, limit }: { content: CertificationContent; limit?: number }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {content.studyGuides.slice(0, limit).map((g) => (
        <li key={g.slug} className="card card-hover flex flex-col p-5">
          <h3 className="font-semibold">{g.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{g.description}</p>
          <p className="mt-3 mb-4 text-xs text-muted">Last reviewed {formatDate(g.lastReviewed)}</p>
          <Link
            href={`${certPath(content.certification.slug)}study-guide/${g.slug}/`}
            className={button("secondary", "sm", "mt-auto self-start")}
          >
            Read guide<span className="sr-only">: {g.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DomainTable({ content }: { content: CertificationContent }) {
  const base = certPath(content.certification.slug);
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">Exam domains, weights and available practice questions</caption>
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th scope="col" className="p-4 font-medium">
              Domain
            </th>
            <th scope="col" className="p-4 text-right font-medium">
              Exam weight
            </th>
            <th scope="col" className="p-4 text-right font-medium">
              Practice
            </th>
          </tr>
        </thead>
        <tbody>
          {content.domains.map((d) => {
            const count = content.questions.filter((q) => q.domainId === d.id).length;
            return (
              <tr key={d.id} className="border-b border-line align-top last:border-0">
                <th scope="row" className="p-4 text-left font-normal">
                  <span className="font-semibold">
                    {d.number}. {d.name}
                  </span>
                  <span className="mt-1 block text-muted">{d.summary}</span>
                </th>
                <td className="p-4 text-right font-semibold tabular-nums">{d.weight}%</td>
                <td className="whitespace-nowrap p-4 text-right">
                  {count ? (
                    <Link href={`${base}practice/?domain=${d.id}`} className="link">
                      {count} questions<span className="sr-only"> on {d.name}</span>
                    </Link>
                  ) : (
                    <span className="text-muted">Not yet</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
