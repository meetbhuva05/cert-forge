import type { Metadata } from "next";
import { certifications, examPath, getExam } from "@/features/certifications/catalog";
import { ResultsApp } from "@/features/results/results-app";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string; examId: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  certifications.flatMap((c) => c.exams.map((e) => ({ slug: c.certification.slug, examId: e.id })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, examId } = await params;
  const { exam } = getExam(slug, examId);
  return pageMetadata({
    title: `${exam.title} results`,
    description: "Your practice results.",
    path: `${examPath(slug, examId)}results/`,
    index: false,
  });
}

export default async function ResultsPage({ params }: Props) {
  const { slug, examId } = await params;
  const { certification, exam, domains, questions, scenarios } = getExam(slug, examId);
  return (
    <ResultsApp
      certification={{ id: certification.id, slug }}
      exam={{ id: exam.id, title: exam.title }}
      basePath={examPath(slug, examId)}
      domains={domains}
      questions={questions}
      scenarios={scenarios}
    />
  );
}
