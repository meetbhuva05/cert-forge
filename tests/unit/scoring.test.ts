import { describe, expect, it } from "vitest";
import { gradeQuestion, rankTallies, scoreExam } from "@/lib/scoring/score";
import { matching, multiple, single } from "./fixtures";

describe("grading", () => {
  it("grades single choice", () => {
    expect(gradeQuestion(single, ["b"])).toBe("correct");
    expect(gradeQuestion(single, ["a"])).toBe("incorrect");
    expect(gradeQuestion(single, [])).toBe("unanswered");
    expect(gradeQuestion(single, undefined)).toBe("unanswered");
  });

  it("grades multiple choice as all or nothing, ignoring order", () => {
    expect(gradeQuestion(multiple, ["c", "a"])).toBe("correct");
    expect(gradeQuestion(multiple, ["a"])).toBe("incorrect");
    expect(gradeQuestion(multiple, ["a", "b"])).toBe("incorrect");
    expect(gradeQuestion(multiple, ["a", "b", "c"])).toBe("incorrect");
  });

  it("requires every matching pair", () => {
    expect(gradeQuestion(matching, ["i2:t1", "i1:t2"])).toBe("correct");
    expect(gradeQuestion(matching, ["i1:t2"])).toBe("incorrect");
    expect(gradeQuestion(matching, ["i1:t1", "i2:t2"])).toBe("incorrect");
  });
});

describe("score summary", () => {
  const summary = scoreExam([single, multiple, matching], { "q-single": ["b"], "q-multi": ["a"] });

  it("counts outcomes and the raw percentage", () => {
    expect(summary).toMatchObject({ correct: 1, incorrect: 1, unanswered: 1, total: 3, percent: 33 });
  });

  it("breaks results down by domain and difficulty", () => {
    expect(summary.byDomain).toEqual({
      design: { correct: 1, total: 2 },
      integration: { correct: 0, total: 1 },
    });
    expect(summary.byDifficulty).toEqual({ easy: { correct: 1, total: 2 }, hard: { correct: 0, total: 1 } });
    expect(rankTallies(summary.byDomain).map((r) => r.id)).toEqual(["integration", "design"]);
  });

  it("handles an empty exam", () => {
    expect(scoreExam([], {}).percent).toBe(0);
  });
});
