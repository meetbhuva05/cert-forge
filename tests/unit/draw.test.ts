import { describe, expect, it } from "vitest";
import { allocate, drawBalanced, lastSeenFrom } from "@/features/exam/utils/draw";

const domains = [
  { id: "a", weight: 40 },
  { id: "b", weight: 35 },
  { id: "c", weight: 25 },
];
const pool = domains.flatMap((d) =>
  Array.from({ length: 20 }, (_, i) => ({ id: `${d.id}${i}`, domainId: d.id })),
);

/** A fixed pseudo-random sequence so tests are repeatable. */
function sequence(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe("allocate", () => {
  it("follows the weights and always adds up to the requested count", () => {
    const result = allocate(domains, 35, { a: 20, b: 20, c: 20 });
    expect(result).toEqual({ a: 14, b: 12, c: 9 });
    expect(Object.values(result).reduce((x, y) => x + y, 0)).toBe(35);
  });

  it("never exceeds what a domain has and hands the rest to other domains", () => {
    const result = allocate(domains, 35, { a: 5, b: 20, c: 20 });
    expect(result.a).toBe(5);
    expect(Object.values(result).reduce((x, y) => x + y, 0)).toBe(35);
  });

  it("returns fewer questions only when the bank is too small", () => {
    const result = allocate(domains, 35, { a: 3, b: 3, c: 3 });
    expect(Object.values(result).reduce((x, y) => x + y, 0)).toBe(9);
  });
});

describe("drawBalanced", () => {
  it("draws the requested number without duplicates", () => {
    const ids = drawBalanced(pool, domains, 35, new Map(), sequence(1));
    expect(ids).toHaveLength(35);
    expect(new Set(ids).size).toBe(35);
  });

  it("keeps the domain balance", () => {
    const ids = drawBalanced(pool, domains, 35, new Map(), sequence(2));
    const count = (d: string) => ids.filter((id) => id.startsWith(d)).length;
    expect([count("a"), count("b"), count("c")]).toEqual([14, 12, 9]);
  });

  it("differs between draws", () => {
    const first = drawBalanced(pool, domains, 35, new Map(), sequence(3));
    const second = drawBalanced(pool, domains, 35, new Map(), sequence(4));
    expect(new Set(first)).not.toEqual(new Set(second));
  });

  it("prefers questions that were never seen, then the least recently seen", () => {
    const seen = new Map<string, number>();
    for (const q of pool) if (q.id !== "a19" && q.id !== "a18") seen.set(q.id, q.id === "a0" ? 1 : 100);
    const ids = drawBalanced(pool, domains, 35, seen, sequence(5));
    expect(ids).toContain("a19");
    expect(ids).toContain("a18");
    expect(ids).toContain("a0");
  });
});

describe("lastSeenFrom", () => {
  it("keeps the most recent time per question and ignores other certifications", () => {
    const seen = lastSeenFrom(
      [
        { certId: "x", submittedAt: 10, questionIds: ["q1", "q2"] },
        { certId: "x", submittedAt: 30, questionIds: ["q1"] },
        { certId: "y", submittedAt: 99, questionIds: ["q3"] },
      ],
      "x",
    );
    expect(seen.get("q1")).toBe(30);
    expect(seen.get("q2")).toBe(10);
    expect(seen.has("q3")).toBe(false);
  });
});
