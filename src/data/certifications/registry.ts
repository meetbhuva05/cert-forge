/**
 * Server-side content access. Only build-time code (pages, sitemap) imports this,
 * so the question bank never lands in a client bundle: pages pass the slice they need.
 */
import {
  certificationSchema,
  currentExamVersion,
  domainSchema,
  examSchema,
  questionSchema,
  scenarioSchema,
  studyGuideSchema,
} from "@/lib/validation/schemas";
import { bundles } from "./bundles";

/** Below this a certification page stays noindex and out of the sitemap. */
export const MIN_QUESTIONS_TO_INDEX = 12;

function load(bundle: (typeof bundles)[number]) {
  const parsed = certificationSchema.parse(bundle.certification);
  const certification = { ...parsed, examFacts: currentExamVersion(parsed.examVersions) };
  const questions = bundle.questions
    .map((q) => questionSchema.parse(q))
    .filter((q) => q.status === "published");
  const domains = bundle.domains.map((d) => domainSchema.parse(d)).sort((a, b) => a.number - b.number);
  const studyGuides = bundle.studyGuides
    .map((g) => studyGuideSchema.parse(g))
    .filter((g) => g.status === "published");
  return {
    certification,
    domains,
    scenarios: bundle.scenarios.map((s) => scenarioSchema.parse(s)),
    questions,
    exams: bundle.exams
      .map((e) => examSchema.parse(e))
      .filter((e) => e.status === "published")
      .sort((a, b) => a.number - b.number),
    studyGuides,
    ready:
      questions.length >= MIN_QUESTIONS_TO_INDEX &&
      studyGuides.length > 0 &&
      domains.every((d) => questions.some((q) => q.domainId === d.id)),
  };
}

export type CertificationContent = ReturnType<typeof load>;

export const certifications: CertificationContent[] = bundles
  .map(load)
  .sort((a, b) => a.certification.order - b.certification.order);

export function getCertification(slug: string): CertificationContent {
  const found = certifications.find((c) => c.certification.slug === slug);
  if (!found) throw new Error(`Unknown certification: ${slug}`);
  return found;
}

export function getExam(slug: string, examId: string) {
  const content = getCertification(slug);
  const exam = content.exams.find((e) => e.id === examId);
  if (!exam) throw new Error(`Unknown exam: ${examId}`);
  const byId = new Map(content.questions.map((q) => [q.id, q]));
  // A drawn exam can show any published question, so the client receives the whole bank.
  const questions = exam.draw ? content.questions : exam.questionIds.map((id) => byId.get(id)!);
  const used = new Set(questions.map((q) => q.scenarioId));
  return { ...content, exam, questions, scenarios: content.scenarios.filter((s) => used.has(s.id)) };
}

export const certPath = (slug: string) => `/certifications/${slug}/`;
export const examPath = (slug: string, examId: string) => `/certifications/${slug}/mock-exams/${examId}/`;
