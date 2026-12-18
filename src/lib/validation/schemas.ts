import { z } from "zod";

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "ids are lowercase letters, digits and hyphens");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
/** Some guides state only a month. */
const effectiveDate = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/);
const text = z.string().trim().min(1);

export const referenceSchema = z.object({ title: text, url: z.url().startsWith("https://") });

export const exhibitSchema = z.object({
  title: text,
  kind: z.enum(["code", "config", "log", "data"]),
  content: text,
});

export const difficultySchema = z.enum(["easy", "medium", "hard"]);
export const questionTypeSchema = z.enum(["single", "multiple", "yes-no", "matching"]);

const optionSchema = z.object({ id, text, explanation: text });

const questionBase = {
  id,
  certificationId: id,
  domainId: id,
  objectiveId: id,
  difficulty: difficultySchema,
  scenarioId: id.optional(),
  context: text.optional(),
  prompt: text,
  explanation: text,
  references: z.array(referenceSchema).min(1, "at least one documentation reference is required"),
  version: z.number().int().positive(),
  status: z.enum(["draft", "reviewed", "published"]),
  lastReviewed: isoDate,
  exhibits: z.array(exhibitSchema).optional(),
};

export const questionSchema = z.discriminatedUnion("type", [
  z.object({
    ...questionBase,
    type: z.literal("single"),
    options: z.array(optionSchema).min(3),
    correctOptionIds: z.array(id).length(1),
  }),
  z.object({
    ...questionBase,
    type: z.literal("multiple"),
    options: z.array(optionSchema).min(4),
    correctOptionIds: z.array(id).min(2),
  }),
  z.object({
    ...questionBase,
    type: z.literal("yes-no"),
    options: z.array(optionSchema).length(2),
    correctOptionIds: z.array(id).length(1),
  }),
  z.object({
    ...questionBase,
    type: z.literal("matching"),
    items: z.array(z.object({ id, text, explanation: text })).min(2),
    targets: z.array(z.object({ id, text })).min(2),
    matches: z.record(id, id),
  }),
]);

export const scenarioSchema = z.object({
  id,
  certificationId: id,
  title: text,
  organization: text,
  context: text,
  requirements: z.array(text).min(1),
  constraints: z.array(text).min(1),
  exhibits: z.array(exhibitSchema).optional(),
});

export const domainSchema = z.object({
  id,
  number: z.number().int().positive(),
  name: text,
  weight: z.number().min(0).max(100),
  summary: text,
  objectives: z.array(z.object({ id, name: text })).min(1),
});

export const examSchema = z.object({
  id,
  certificationId: id,
  number: z.number().int().positive(),
  title: text,
  description: text,
  /** Exam guide version this mock exam was built against. */
  guideVersion: text,
  durationMinutes: z.number().int().positive(),
  questionCount: z.number().int().positive(),
  difficulty: z.enum(["easy", "medium", "hard", "mixed"]),
  isFullLength: z.boolean(),
  status: z.enum(["draft", "published"]),
  updated: isoDate,
  /** Fixed exams list their questions. A drawn exam leaves this empty and sets `draw`. */
  questionIds: z.array(id),
  /** Draw this many questions from the whole published bank each time the exam is started. */
  draw: z.object({ count: z.number().int().positive() }).optional(),
});

export const certificationSchema = z.object({
  id,
  slug: id,
  name: text,
  shortName: text,
  code: text,
  provider: text,
  summary: text,
  overview: z.array(text).min(1),
  audience: z.array(text).min(1),
  questionTypes: z.array(questionTypeSchema).min(1),
  /** One entry per published exam guide version. The latest effective one is current. */
  examVersions: z
    .array(
      z.object({
        questionCount: z.number().int().positive(),
        /** Omit when the guide does not say how many items are scored. */
        scoredCount: z.number().int().positive().optional(),
        durationMinutes: z.number().int().positive(),
        format: text,
        delivery: text,
        prerequisites: text,
        passingScore: text,
        fee: text,
        validity: text,
        guideVersion: text,
        guideEffective: effectiveDate,
      }),
    )
    .min(1),
  /** Lower numbers are listed first. */
  order: z.number().int().positive(),
  /** Short phrase naming what the certification tests, used in page descriptions. */
  focus: text,
  officialLinks: z.array(referenceSchema).min(1),
  roadmap: z.array(z.object({ title: text, detail: text })).min(1),
  faqs: z.array(z.object({ q: text, a: text })).min(1),
  lastVerified: isoDate,
  contentUpdated: isoDate,
});

export const studyGuideSchema = z.object({
  slug: id,
  certificationId: id,
  title: text,
  description: text,
  status: z.enum(["draft", "published"]),
  lastReviewed: isoDate,
  domainIds: z.array(id).min(1),
  intro: z.array(text).min(1),
  objectives: z.array(text).min(1),
  sections: z
    .array(
      z.object({
        id,
        heading: text,
        paragraphs: z.array(text).default([]),
        bullets: z.array(text).optional(),
        code: z.object({ caption: text, content: text }).optional(),
        table: z
          .object({ caption: text, columns: z.array(text).min(2), rows: z.array(z.array(text)).min(1) })
          .optional(),
      }),
    )
    .min(3),
  mistakes: z.array(text).min(1),
  references: z.array(referenceSchema).min(1),
  related: z.array(id),
});

export type ExamVersion = z.infer<typeof certificationSchema>["examVersions"][number];

export function currentExamVersion(versions: ExamVersion[]): ExamVersion {
  return [...versions].sort((a, b) => b.guideEffective.localeCompare(a.guideEffective))[0]!;
}

export type Reference = z.infer<typeof referenceSchema>;
export type Exhibit = z.infer<typeof exhibitSchema>;
export type Difficulty = z.infer<typeof difficultySchema>;
export type QuestionType = z.infer<typeof questionTypeSchema>;
export type Question = z.infer<typeof questionSchema>;
export type QuestionOption = z.infer<typeof optionSchema>;
export type Scenario = z.infer<typeof scenarioSchema>;
export type Domain = z.infer<typeof domainSchema>;
export type Exam = z.infer<typeof examSchema>;
export type Certification = z.infer<typeof certificationSchema>;
export type StudyGuide = z.infer<typeof studyGuideSchema>;
