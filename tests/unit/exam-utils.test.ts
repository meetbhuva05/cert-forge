import { describe, expect, it } from "vitest";
import { seededShuffle } from "@/features/exam/utils/order";
import { clampIndex, navigatorState, toggleSelection } from "@/features/exam/utils/status";
import { createDeadline, formatDuration, isExpired, remainingMs } from "@/features/exam/utils/timer";
import { buildSession, eligibleQuestions, type PracticeFilters } from "@/features/practice/select";
import { matching, multiple, single } from "./fixtures";

describe("timer", () => {
  it("derives remaining time from an absolute deadline", () => {
    const deadline = createDeadline(1_000, 120);
    expect(remainingMs(deadline, 1_000)).toBe(7_200_000);
    expect(remainingMs(deadline, 1_000 + 3_600_000)).toBe(3_600_000);
    expect(remainingMs(deadline, deadline + 5_000)).toBe(0);
    expect(isExpired(deadline, deadline)).toBe(true);
  });

  it("formats durations", () => {
    expect(formatDuration(7_200_000)).toBe("2:00:00");
    expect(formatDuration(61_000)).toBe("01:01");
    expect(formatDuration(400)).toBe("00:01");
  });
});

describe("navigation and status", () => {
  it("keeps the index in range", () => {
    expect(clampIndex(-1, 5)).toBe(0);
    expect(clampIndex(9, 5)).toBe(4);
  });

  it("describes navigator state without relying on color", () => {
    expect(navigatorState(2, 2, true, true).label).toBe(
      "Question 3, answered, marked for review, current question",
    );
    expect(navigatorState(0, 2, false, false).label).toBe("Question 1, unanswered");
  });

  it("limits multi-select to the requested count", () => {
    expect(toggleSelection(["a"], "b", 1)).toEqual(["b"]);
    expect(toggleSelection(["a"], "b", 2)).toEqual(["a", "b"]);
    expect(toggleSelection(["a", "b"], "c", 2)).toEqual(["a", "b"]);
    expect(toggleSelection(["a", "b"], "a", 2)).toEqual(["b"]);
  });

  it("orders deterministically for a seed", () => {
    const items = ["a", "b", "c", "d", "e", "f"];
    expect(seededShuffle(items, "seed-1")).toEqual(seededShuffle(items, "seed-1"));
    expect(seededShuffle(items, "seed-1").sort()).toEqual(items);
    expect(seededShuffle(items, "seed-1")).not.toEqual(seededShuffle(items, "seed-2"));
  });
});

describe("practice selection", () => {
  const all = [single, multiple, matching];
  const filters: PracticeFilters = {
    domain: "all",
    difficulty: "all",
    source: "all",
    count: 10,
    randomize: true,
  };
  const context = {
    bookmarks: ["q-match"],
    practice: {
      "q-multi": { certId: "ccar-p", domainId: "integration", correct: false, answeredAt: 1, times: 1 },
    },
  };

  it("filters by domain, bookmarks and mistakes", () => {
    expect(eligibleQuestions(all, { ...filters, domain: "integration" }, context).map((q) => q.id)).toEqual([
      "q-multi",
    ]);
    expect(eligibleQuestions(all, { ...filters, source: "bookmarked" }, context).map((q) => q.id)).toEqual([
      "q-match",
    ]);
    expect(eligibleQuestions(all, { ...filters, source: "incorrect" }, context).map((q) => q.id)).toEqual([
      "q-multi",
    ]);
  });

  it("never repeats a question in a session", () => {
    const ids = buildSession(all, filters, "x");
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(3);
  });
});
