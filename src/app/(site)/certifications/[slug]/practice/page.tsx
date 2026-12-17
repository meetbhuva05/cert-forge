import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ads/ad-slot";
import { PageHeader } from "@/components/ui/page";
import { certifications, certPath, getCertification } from "@/features/certifications/catalog";
import { PracticeApp } from "@/features/practice/practice-app";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => certifications.map((c) => ({ slug: c.certification.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { certification: c, ready } = getCertification((await params).slug);
  return pageMetadata({
    index: ready,
    title: `${c.code} practice questions with explanations`,
    description: `Free ${c.shortName} practice questions by domain and difficulty, on ${c.focus}, with every option explained.`,
    path: `${certPath(c.slug)}practice/`,
  });
}

export default async function PracticePage({ params }: Props) {
  const content = getCertification((await params).slug);
  const { certification: c, domains, questions, scenarios, studyGuides } = content;
  const base = certPath(c.slug);
  return (
    <>
      <PageHeader
        crumbs={[
          { name: "Certifications", path: "/certifications/" },
          { name: c.shortName, path: base },
          { name: "Practice", path: `${base}practice/` },
        ]}
        title={`${c.code} practice questions`}
        lead={`Untimed practice from ${questions.length} original scenario-based questions. Check each answer and see why every option is right or wrong.`}
      />
      <div className="container-page grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <PracticeApp certificationId={c.id} domains={domains} questions={questions} scenarios={scenarios} />
        <aside>
          <h2 className="font-semibold">What the questions cover</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {domains.map((d) => (
              <li key={d.id} className="flex justify-between gap-3">
                <span>{d.name}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {questions.filter((q) => q.domainId === d.id).length}
                </span>
              </li>
            ))}
          </ul>
          <h2 className="mt-6 font-semibold">Read first</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {studyGuides.map((g) => (
              <li key={g.slug}>
                <Link className="link" href={`${base}study-guide/${g.slug}/`}>
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
          <AdSlot placement="sidebar" className="max-lg:hidden" />
        </aside>
      </div>
    </>
  );
}
