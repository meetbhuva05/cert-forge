import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { button } from "@/components/ui/button";
import { formatDate, PageHeader } from "@/components/ui/page";
import { certifications, certPath, examPath, getExam } from "@/features/certifications/catalog";
import { allocate } from "@/features/exam/utils/draw";
import { quizJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string; examId: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  certifications.flatMap((c) => c.exams.map((e) => ({ slug: c.certification.slug, examId: e.id })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, examId } = await params;
  const { certification: c, exam } = getExam(slug, examId);
  return pageMetadata({
    title: `${c.code} ${exam.title}: ${exam.questionCount} questions`,
    description: `A free ${exam.durationMinutes}-minute, ${exam.questionCount}-question scenario-based mock test for ${c.name}.`,
    path: examPath(slug, examId),
  });
}

export default async function ExamLandingPage({ params }: Props) {
  const { slug, examId } = await params;
  const { certification: c, exam, questions, scenarios, domains } = getExam(slug, examId);
  const base = certPath(slug);
  const path = examPath(slug, examId);
  const perDomain = exam.draw
    ? allocate(
        domains,
        exam.draw.count,
        Object.fromEntries(domains.map((d) => [d.id, questions.filter((q) => q.domainId === d.id).length])),
      )
    : null;
  return (
    <>
      <JsonLd
        data={quizJsonLd({
          name: `${c.code} ${exam.title}`,
          description: exam.description,
          path,
          about: c.name,
        })}
      />
      <PageHeader
        crumbs={[
          { name: c.shortName, path: base },
          { name: "Mock exams", path: `${base}mock-exams/` },
          { name: exam.title, path },
        ]}
        title={`${c.code} ${exam.title}`}
        lead={exam.description}
      >
        <a href={`${path}session/`} className={button("primary", "lg")}>
          Start or resume exam
        </a>
      </PageHeader>
      <div className="container-page grid gap-10 py-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold">What is in this exam</h2>
          <p className="mt-2 text-muted">
            {exam.questionCount} questions in {exam.durationMinutes} minutes. Updated{" "}
            {formatDate(exam.updated)}.
            {exam.draw &&
              ` Each start draws a new set from ${questions.length} published questions, following the domain weighting.`}
          </p>
          <table className="card mt-4 w-full text-sm">
            <caption className="sr-only">Questions per domain</caption>
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th scope="col" className="p-3 font-medium">
                  Domain
                </th>
                <th scope="col" className="p-3 text-right font-medium">
                  Questions
                </th>
              </tr>
            </thead>
            <tbody>
              {domains.map((d) => (
                <tr key={d.id} className="border-b border-line last:border-0">
                  <th scope="row" className="p-3 text-left font-normal">
                    {d.name}
                  </th>
                  <td className="p-3 text-right tabular-nums">
                    {perDomain ? perDomain[d.id] : questions.filter((q) => q.domainId === d.id).length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section>
          <h2 className="text-xl font-semibold">
            {exam.draw ? "Scenarios that can appear" : "Scenarios you will work through"}
          </h2>
          <ul className="mt-4 space-y-3">
            {scenarios.map((s) => (
              <li key={s.id} className="card p-4">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.organization}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm leading-relaxed">
            Prefer to learn first? Read the{" "}
            <Link href={`${base}study-guide/`} className="link">
              study guides
            </Link>{" "}
            or use{" "}
            <Link href={`${base}practice/`} className="link">
              untimed practice mode
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
