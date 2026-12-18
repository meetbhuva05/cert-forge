import type { Metadata } from "next";
import { ExamApp } from "@/features/exam/components/exam-app";
import { certifications, examPath, getExam } from "@/data/certifications/registry";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string; examId: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  certifications.flatMap((c) => c.exams.map((e) => ({ slug: c.certification.slug, examId: e.id })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, examId } = await params;
  const { exam } = getExam(slug, examId);
  return pageMetadata({
    title: `${exam.title} session`,
    description: exam.description,
    path: `${examPath(slug, examId)}session/`,
    index: false,
  });
}

export default async function SessionPage({ params }: Props) {
  const { slug, examId } = await params;
  const { certification, exam, questions, scenarios, domains } = getExam(slug, examId);
  return (
    <ExamApp
      certification={{ id: certification.id, name: certification.name, code: certification.code }}
      basePath={examPath(slug, examId)}
      exam={exam}
      domains={domains.map((d) => ({ id: d.id, weight: d.weight }))}
      questions={questions}
      scenarios={scenarios}
    />
  );
}
