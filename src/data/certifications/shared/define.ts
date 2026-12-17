import type { Difficulty, Exhibit, Question } from "@/lib/validation/schemas";
import { refs } from "./refs";

/** [stable option id, is correct, option text, why it is right or wrong] */
type OptionTuple = [id: string, correct: boolean, text: string, explanation: string];

interface Draft {
  id: string;
  objective: string;
  level: Difficulty;
  scenario?: string;
  prompt: string;
  exhibit?: Exhibit;
  options: OptionTuple[];
  why: string;
  refs: (keyof typeof refs)[];
  /** Defaults to "published". Use "draft" until the question has been reviewed. */
  status?: Question["status"];
  reviewed?: string;
  version?: number;
}

/** Question ids are `<prefix>-<domain>-<draft id>` and must never change once published. */
export const questionDefiner =
  (certificationId: string, prefix: string) =>
  (domainId: string, drafts: Draft[]): Question[] =>
    drafts.map((d) => {
      const correct = d.options.filter((o) => o[1]).map((o) => o[0]);
      return {
        id: `${prefix}-${domainId}-${d.id}`,
        certificationId,
        domainId,
        objectiveId: d.objective,
        type: correct.length > 1 ? "multiple" : "single",
        difficulty: d.level,
        scenarioId: d.scenario,
        prompt: d.prompt,
        exhibits: d.exhibit ? [d.exhibit] : undefined,
        options: d.options.map(([id, , text, explanation]) => ({ id, text, explanation })),
        correctOptionIds: correct,
        explanation: d.why,
        references: d.refs.map((key) => refs[key]),
        version: d.version ?? 1,
        status: d.status ?? "published",
        lastReviewed: d.reviewed ?? "2026-12-17",
      };
    });
