import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ads/ad-slot";
import { PageHeader } from "@/components/ui/page";
import { certifications, certPath, getCertification } from "@/features/certifications/catalog";
import { ExamList } from "@/features/certifications/exam-list";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => certifications.map((c) => ({ slug: c.certification.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { certification: c, exams } = getCertification((await params).slug);
  return pageMetadata({
    index: exams.length > 0,
    title: `${c.shortName} mock exams (${c.code} practice exam)`,
    description: `Free timed ${c.code} mock tests with scenario-based questions, explanations and domain results.`,
    path: `${certPath(c.slug)}mock-exams/`,
  });
}

export default async function MockExamsPage({ params }: Props) {
  const { certification: c, exams } = getCertification((await params).slug);
  const base = certPath(c.slug);
  const typeLabel = c.questionTypes
    .map(
      (t) =>
        ({
          single: "Single answer",
          multiple: "Multiple response",
          "yes-no": "Yes/No",
          matching: "Matching",
        })[t],
    )
    .join(", ");
  return (
    <>
      <PageHeader
        crumbs={[
          { name: "Certifications", path: "/certifications/" },
          { name: c.shortName, path: base },
          { name: "Mock exams", path: `${base}mock-exams/` },
        ]}
        title={`${c.code} mock exams`}
        lead={`The official exam has ${c.examFacts.questionCount} items in ${c.examFacts.durationMinutes} minutes. Each card states exactly how long our exam is.`}
      />
      <div className="container-page py-10">
        {exams.length === 0 && (
          <p className="mb-6">
            No mock exam is published for {c.code} yet.{" "}
            <Link className="link" href={`${base}practice/`}>
              Practice the available questions
            </Link>
            .
          </p>
        )}
        <ExamList
          certificationId={c.id}
          basePath={`${base}mock-exams/`}
          typeLabel={typeLabel}
          exams={exams}
        />
        <AdSlot placement="examList" />
      </div>
    </>
  );
}
