import type { z } from "zod";
import type { certificationSchema, examSchema, studyGuideSchema } from "@/lib/validation/schemas";
import type { Difficulty, Question } from "@/lib/validation/schemas";
import type { ContentBundle } from "@/lib/validation/validate";
import { questionDefiner } from "./define";
import type { refs } from "./refs";

/** Compact form for a single-answer question. Options are shuffled when displayed. */
export type Item = [
  id: string,
  objective: string,
  level: Difficulty,
  prompt: string,
  right: [text: string, why: string],
  wrong: [text: string, why: string][],
  explanation: string,
  refs: (keyof typeof refs)[],
];

type CertificationInput = z.input<typeof certificationSchema>;
type Guide = Omit<z.input<typeof studyGuideSchema>, "certificationId" | "status" | "lastReviewed">;

const DATE = "2026-12-17";

/** Figures shared by every guide read on 2026-12-17; per-exam values are passed in. */
export const commonFacts = {
  delivery: "Proctored: online and/or test center",
  passingScore: "Scaled score of 720 on a scale of 100 to 1,000",
  validity: "12 months from the date awarded",
  durationMinutes: 120,
};

export function starterBundle(input: {
  certification: Omit<
    CertificationInput,
    "roadmap" | "lastVerified" | "contentUpdated" | "provider" | "faqs"
  >;
  pdf: string;
  page: string;
  minutesPerItem?: number;
  domains: { id: string; name: string; weight: number; summary: string; items: Item[] }[];
  objectives: Record<string, string>;
  guides: Guide[];
}): ContentBundle {
  const version = input.certification.examVersions[0]!;
  const c = input.certification;
  const define = questionDefiner(c.id, c.id.replaceAll("-", ""));
  const questions: Question[] = input.domains.flatMap((d) =>
    define(
      d.id,
      d.items.map(([id, objective, level, prompt, right, wrong, why, keys]) => ({
        id,
        objective,
        level,
        prompt,
        why,
        refs: keys,
        options: [
          ["answer", true, right[0], right[1]],
          ...wrong.map(([text, reason], i): [string, boolean, string, string] => [
            `alt-${i + 1}`,
            false,
            text,
            reason,
          ]),
        ],
      })),
    ),
  );
  const exam: z.input<typeof examSchema> = {
    id: "diagnostic-1",
    certificationId: c.id,
    number: 1,
    title: `Diagnostic mock (${questions.length} questions)`,
    description: `A short timed check across every ${c.code} domain. It is not a full-length exam: the real one has ${version.questionCount} items.`,
    guideVersion: version.guideVersion,
    durationMinutes: Math.round(questions.length * (version.durationMinutes / version.questionCount)),
    questionCount: questions.length,
    difficulty: "mixed",
    isFullLength: false,
    status: "published",
    updated: DATE,
    questionIds: questions.map((q) => q.id),
  };
  const certification: CertificationInput = {
    ...c,
    provider: "Anthropic",
    officialLinks: [
      { title: `Official exam guide, version ${version.guideVersion} (PDF)`, url: input.pdf },
      { title: "Anthropic certification page (Partner Academy)", url: input.page },
      { title: "Anthropic exams at Pearson VUE", url: "https://www.pearsonvue.com/us/en/anthropic.html" },
      ...c.officialLinks,
    ],
    roadmap: [
      {
        title: "Read the official exam guide",
        detail: "Self-assess against every objective in the blueprint.",
      },
      { title: "Take the diagnostic mock", detail: "Use the domain results to decide where to start." },
      {
        title: "Study by weight",
        detail: "Give the most time to heavily weighted domains you scored low in.",
      },
      { title: "Practice by domain", detail: "Read why each rejected option fails, and bookmark guesses." },
      {
        title: "Get hands-on",
        detail: "Reproduce the situations in real work; the exam tests judgment, not recall.",
      },
    ],
    faqs: [
      {
        q: `How many questions are on the ${c.code} exam and how long is it?`,
        a: `Version ${version.guideVersion} of the official guide lists ${version.questionCount} items with a ${version.durationMinutes}-minute time limit.`,
      },
      {
        q: "Is there a full-length mock exam here?",
        a: "Not yet. The question set for this certification is still small, so only a short diagnostic mock is offered.",
      },
      {
        q: "Are these real exam questions?",
        a: "No. They are original questions written from the public blueprint and product documentation.",
      },
      { q: "Is this site affiliated with Anthropic?", a: "No. This is an independent preparation resource." },
    ],
    lastVerified: DATE,
    contentUpdated: DATE,
  };
  return {
    certification,
    domains: input.domains.map((d, i) => {
      const used = [...new Set(d.items.map((item) => item[1]))];
      return {
        id: d.id,
        number: i + 1,
        name: d.name,
        weight: d.weight,
        summary: d.summary,
        objectives: used.map((id) => ({ id, name: input.objectives[id] })),
      };
    }),
    scenarios: [],
    questions,
    exams: [exam],
    studyGuides: input.guides.map((g) => ({
      ...g,
      certificationId: c.id,
      status: "published",
      lastReviewed: DATE,
    })),
  };
}
