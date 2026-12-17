import { beforeEach, describe, expect, it, vi } from "vitest";
import { useProgressStore } from "@/features/exam/store/progress-store";
import { emptyProgress, sessionKey, STORAGE_KEY } from "@/lib/storage/schema";
import {
  deserialize,
  loadProgress,
  migrate,
  parseImport,
  saveProgress,
  serialize,
} from "@/lib/storage/storage";
import { multiple, single } from "./fixtures";

describe("storage", () => {
  it("round-trips progress", () => {
    const progress = { ...emptyProgress(), bookmarks: ["a"] };
    expect(deserialize(serialize(progress))).toEqual(progress);
    expect(saveProgress(progress)).toBeNull();
    expect(loadProgress()).toEqual({ progress, issue: null });
  });

  it("migrates version 1 data", () => {
    const migrated = migrate({ version: 1, sessions: {}, attempts: [], bookmarks: { q1: true } });
    expect(migrated).toMatchObject({ version: 2, bookmarks: ["q1"], practice: {} });
  });

  it("rejects newer, invalid and oversized imports", () => {
    expect(() => migrate({ version: 99 })).toThrow(/newer/);
    expect(parseImport("not json").ok).toBe(false);
    expect(parseImport(JSON.stringify({ version: 2, sessions: 3 })).ok).toBe(false);
    expect(parseImport("x".repeat(2_000_001)).ok).toBe(false);
  });

  it("keeps a copy of corrupted data", () => {
    localStorage.setItem(STORAGE_KEY, "{broken");
    expect(loadProgress().issue).toBe("corrupt");
    expect(localStorage.getItem(`${STORAGE_KEY}.corrupt`)).toBe("{broken");
  });

  it("reports quota errors", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(saveProgress(emptyProgress())).toBe("quota");
    spy.mockRestore();
  });
});

describe("exam session store", () => {
  const key = sessionKey("ccar-p", "exam");
  const store = () => useProgressStore.getState();
  const start = () => store().startExam("ccar-p", "exam", ["q-single", "q-multi"], 60);

  beforeEach(() => store().clear());

  it("starts once and never resets a running timer", () => {
    start();
    const first = store().progress.sessions[key]!;
    start();
    expect(store().progress.sessions[key]).toBe(first);
  });

  it("navigates, flags, answers and clears, persisting each change", () => {
    start();
    store().goTo(key, 5);
    store().toggleFlag(key, "q-multi");
    store().setAnswer(key, "q-single", ["b"]);
    const saved = () => loadProgress().progress.sessions[key]!;
    expect(saved()).toMatchObject({ currentIndex: 1, flagged: ["q-multi"], answers: { "q-single": ["b"] } });
    store().toggleFlag(key, "q-multi");
    store().setAnswer(key, "q-single", []);
    expect(saved().flagged).toEqual([]);
    expect(saved().answers).toEqual({});
  });

  it("scores on submit and removes the session", () => {
    start();
    store().setAnswer(key, "q-single", ["b"]);
    const attempt = store().submitExam(key, [single, multiple])!;
    expect(attempt.summary).toMatchObject({ correct: 1, unanswered: 1, percent: 50 });
    expect(store().progress.sessions[key]).toBeUndefined();
    expect(loadProgress().progress.attempts).toHaveLength(1);
  });

  it("freezes answers after the deadline and records time at the deadline", () => {
    vi.useFakeTimers();
    start();
    vi.advanceTimersByTime(3 * 3_600_000);
    store().setAnswer(key, "q-single", ["b"]);
    const attempt = store().submitExam(key, [single, multiple], true)!;
    expect(attempt.answers).toEqual({});
    expect(attempt.timeTakenMs).toBe(3_600_000);
    expect(attempt.autoSubmitted).toBe(true);
    vi.useRealTimers();
  });
});
