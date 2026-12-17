import { z } from "zod";

export const STORAGE_KEY = "certforge.progress";
export const STORAGE_VERSION = 2;

const tally = z.object({ correct: z.number(), total: z.number() });
const answers = z.record(z.string(), z.array(z.string()));

export const sessionSchema = z.object({
  certId: z.string(),
  examId: z.string(),
  seed: z.string(),
  startedAt: z.number(),
  deadline: z.number(),
  currentIndex: z.number().int().min(0),
  questionIds: z.array(z.string()).min(1),
  answers,
  flagged: z.array(z.string()),
});

export const attemptSchema = z.object({
  id: z.string(),
  certId: z.string(),
  examId: z.string(),
  seed: z.string(),
  startedAt: z.number(),
  submittedAt: z.number(),
  timeTakenMs: z.number().min(0),
  autoSubmitted: z.boolean(),
  questionIds: z.array(z.string()),
  answers,
  flagged: z.array(z.string()),
  summary: z.object({
    correct: z.number(),
    incorrect: z.number(),
    unanswered: z.number(),
    total: z.number(),
    percent: z.number().min(0).max(100),
    byDomain: z.record(z.string(), tally),
    byDifficulty: z.partialRecord(z.enum(["easy", "medium", "hard"]), tally),
    byObjective: z.record(z.string(), tally),
  }),
});

export const practiceRecordSchema = z.object({
  certId: z.string(),
  domainId: z.string(),
  correct: z.boolean(),
  answeredAt: z.number(),
  times: z.number().int().positive(),
});

export const progressSchema = z.object({
  version: z.literal(STORAGE_VERSION),
  sessions: z.record(z.string(), sessionSchema),
  attempts: z.array(attemptSchema),
  practice: z.record(z.string(), practiceRecordSchema),
  bookmarks: z.array(z.string()),
});

export type ExamSession = z.infer<typeof sessionSchema>;
export type Attempt = z.infer<typeof attemptSchema>;
export type PracticeRecord = z.infer<typeof practiceRecordSchema>;
export type Progress = z.infer<typeof progressSchema>;

export const emptyProgress = (): Progress => ({
  version: STORAGE_VERSION,
  sessions: {},
  attempts: [],
  practice: {},
  bookmarks: [],
});
export const sessionKey = (certId: string, examId: string) => `${certId}:${examId}`;
