import type { Difficulty, Question } from "@/lib/validation/schemas";
import type { Answer } from "@/types/content";

export type Outcome = "correct" | "incorrect" | "unanswered";
export interface Tally {
  correct: number;
  total: number;
}
export interface ScoreSummary {
  correct: number;
  incorrect: number;
  unanswered: number;
  total: number;
  /** Raw percentage of items answered correctly. A practice score, not a vendor scaled score. */
  percent: number;
  byDomain: Record<string, Tally>;
  byDifficulty: Partial<Record<Difficulty, Tally>>;
  byObjective: Record<string, Tally>;
}

export function correctAnswer(question: Question): Answer {
  return question.type === "matching"
    ? Object.entries(question.matches).map(([item, target]) => `${item}:${target}`)
    : question.correctOptionIds;
}

/** All-or-nothing: the selected set must equal the correct set. */
export function gradeQuestion(question: Question, answer: Answer | undefined): Outcome {
  if (!answer || answer.length === 0) return "unanswered";
  const expected = correctAnswer(question);
  const given = new Set(answer);
  return given.size === expected.length && expected.every((id) => given.has(id)) ? "correct" : "incorrect";
}

export function requiredSelections(question: Question): number {
  return correctAnswer(question).length;
}

export const percentOf = (tally: Tally) =>
  tally.total === 0 ? 0 : Math.round((tally.correct / tally.total) * 100);

function add<K extends string>(map: Partial<Record<K, Tally>>, key: K, correct: boolean) {
  const tally = (map[key] ??= { correct: 0, total: 0 });
  tally.total += 1;
  if (correct) tally.correct += 1;
}

export function scoreExam(questions: Question[], answers: Record<string, Answer>): ScoreSummary {
  const summary: ScoreSummary = {
    correct: 0,
    incorrect: 0,
    unanswered: 0,
    total: questions.length,
    percent: 0,
    byDomain: {},
    byDifficulty: {},
    byObjective: {},
  };
  for (const question of questions) {
    const outcome = gradeQuestion(question, answers[question.id]);
    summary[outcome] += 1;
    const ok = outcome === "correct";
    add(summary.byDomain, question.domainId, ok);
    add(summary.byDifficulty, question.difficulty, ok);
    add(summary.byObjective, `${question.domainId}/${question.objectiveId}`, ok);
  }
  summary.percent = percentOf(summary);
  return summary;
}

/** Highest and lowest scoring groups, weakest first. Groups that tie at 100% are never "weak". */
export function rankTallies(
  tallies: Record<string, Tally>,
): { id: string; percent: number; total: number }[] {
  return Object.entries(tallies)
    .map(([id, t]) => ({ id, percent: percentOf(t), total: t.total }))
    .sort((a, b) => a.percent - b.percent || b.total - a.total);
}
