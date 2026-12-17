import { gradeQuestion } from "@/lib/scoring/score";
import type { Attempt, PracticeRecord } from "@/lib/storage/schema";
import type { Question } from "@/lib/validation/schemas";
import { seededShuffle } from "@/features/exam/utils/order";

export type PracticeSource = "all" | "bookmarked" | "incorrect" | "attempt";

export interface PracticeFilters {
  domain: string;
  difficulty: string;
  source: PracticeSource;
  count: number;
  randomize: boolean;
}

export interface PracticeContext {
  bookmarks: string[];
  practice: Record<string, PracticeRecord>;
  attempt?: Attempt;
}

export function eligibleQuestions(questions: Question[], filters: PracticeFilters, context: PracticeContext) {
  return questions.filter((q) => {
    if (filters.domain !== "all" && q.domainId !== filters.domain) return false;
    if (filters.difficulty !== "all" && q.difficulty !== filters.difficulty) return false;
    if (filters.source === "bookmarked") return context.bookmarks.includes(q.id);
    if (filters.source === "incorrect") return context.practice[q.id]?.correct === false;
    if (filters.source === "attempt") {
      const attempt = context.attempt;
      return (
        Boolean(attempt?.questionIds.includes(q.id)) && gradeQuestion(q, attempt!.answers[q.id]) !== "correct"
      );
    }
    return true;
  });
}

/** A session never repeats a question. */
export function buildSession(pool: Question[], filters: PracticeFilters, seed: string): string[] {
  const ordered = filters.randomize ? seededShuffle(pool, seed) : pool;
  return ordered.slice(0, filters.count).map((q) => q.id);
}
