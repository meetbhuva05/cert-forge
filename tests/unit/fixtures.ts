import type { Question } from "@/lib/validation/schemas";

const base = {
  certificationId: "ccar-p",
  domainId: "design",
  objectiveId: "value",
  difficulty: "easy" as const,
  prompt: "Prompt?",
  explanation: "Because.",
  references: [{ title: "Doc", url: "https://example.com/doc" }],
  version: 1,
  status: "published" as const,
  lastReviewed: "2026-01-01",
};
const option = (id: string) => ({ id, text: `Option ${id}`, explanation: `About ${id}` });

export const single: Question = {
  ...base,
  id: "q-single",
  type: "single",
  options: ["a", "b", "c"].map(option),
  correctOptionIds: ["b"],
};
export const multiple: Question = {
  ...base,
  id: "q-multi",
  domainId: "integration",
  difficulty: "hard",
  type: "multiple",
  options: ["a", "b", "c", "d"].map(option),
  correctOptionIds: ["a", "c"],
};
export const matching: Question = {
  ...base,
  id: "q-match",
  type: "matching",
  items: [
    { id: "i1", text: "First item", explanation: "x" },
    { id: "i2", text: "Second item", explanation: "y" },
  ],
  targets: [
    { id: "t1", text: "Target one" },
    { id: "t2", text: "Target two" },
  ],
  matches: { i1: "t2", i2: "t1" },
};
