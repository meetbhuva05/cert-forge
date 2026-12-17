import { describe, expect, it } from "vitest";
import { bundles } from "@/data/certifications/bundles";
import { validateContent, type ContentBundle } from "@/lib/validation/validate";

const real = bundles[0]!;
const clone = (): ContentBundle => structuredClone(real);
type Loose = Record<string, unknown>;
const q = (b: ContentBundle, i = 0) => b.questions[i] as Loose;
const exam = (b: ContentBundle) => b.exams[0] as Loose & { questionIds: string[] };

describe("content validation", () => {
  it("accepts the shipped content", () => {
    for (const bundle of bundles) expect(validateContent(bundle)).toEqual([]);
  });

  it.each<[string, (b: ContentBundle) => void, RegExp]>([
    ["duplicate question ids", (b) => b.questions.push(q(b)), /duplicate question id/],
    ["invalid answer references", (b) => (q(b).correctOptionIds = ["nope"]), /invalid answer reference/],
    ["missing explanations", (b) => (q(b).explanation = ""), /explanation/],
    ["invalid domains", (b) => (q(b).domainId = "nope"), /invalid domain/],
    ["missing scenarios", (b) => (q(b).scenarioId = "nope"), /missing scenario/],
    ["invalid question types", (b) => (q(b).type = "essay"), /type/],
    [
      "types not enabled for the certification",
      (b) => ((b.certification as Loose).questionTypes = ["multiple"]),
      /not enabled/,
    ],
    ["missing references", (b) => (q(b).references = []), /reference/],
    ["wrong exam counts", (b) => (exam(b).questionCount = 70), /declares 70 questions/],
    [
      "duplicates within an exam",
      (b) => (exam(b).questionIds[1] = exam(b).questionIds[0]!),
      /duplicate question/,
    ],
    ["unpublished questions in published exams", (b) => (q(b).status = "draft"), /unpublished question/],
  ])("detects %s", (_, mutate, expected) => {
    const bundle = clone();
    mutate(bundle);
    expect(validateContent(bundle).join("\n")).toMatch(expected);
  });
});
