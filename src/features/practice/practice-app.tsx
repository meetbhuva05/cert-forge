"use client";

import { Bookmark } from "lucide-react";
import { useEffect, useState } from "react";
import { AdSlot } from "@/components/ads/ad-slot";
import { trackEvent } from "@/components/analytics/track";
import { button } from "@/components/ui/button";
import { gradeQuestion, requiredSelections } from "@/lib/scoring/score";
import type { Domain, Question, Scenario } from "@/lib/validation/schemas";
import { QuestionView } from "@/features/exam/components/question-view";
import { ScenarioPanel } from "@/features/exam/components/scenario-panel";
import { useHydratedProgress, useProgressStore } from "@/features/exam/store/progress-store";
import { createSeed } from "@/features/exam/utils/order";
import { buildSession, eligibleQuestions, type PracticeFilters, type PracticeSource } from "./select";

interface Props {
  certificationId: string;
  domains: Domain[];
  questions: Question[];
  scenarios: Scenario[];
}

interface Run {
  ids: string[];
  seed: string;
  index: number;
  answers: Record<string, string[]>;
  checked: string[];
  done: boolean;
}

const lengths = [10, 20, 30, 50];
const ALL = 1000;

export function PracticeApp({ certificationId, domains, questions, scenarios }: Props) {
  const hydrated = useHydratedProgress();
  const progress = useProgressStore((s) => s.progress);
  const { recordPractice, toggleBookmark } = useProgressStore.getState();
  const [filters, setFilters] = useState<PracticeFilters>({
    domain: "all",
    difficulty: "all",
    source: "all",
    count: 10,
    randomize: true,
  });
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const domain = params.get("domain");
    const attempt = params.get("attempt");
    const source = params.get("source");
    // The query string only exists on the client.
    setAttemptId(attempt);
    setFilters((f) => ({
      ...f,
      domain: domain && domains.some((d) => d.id === domain) ? domain : f.domain,
      source: attempt ? "attempt" : source === "bookmarked" || source === "incorrect" ? source : f.source,
      count: attempt ? ALL : f.count,
    }));
  }, [domains]);

  const attempt = progress.attempts.find((a) => a.id === attemptId);
  const pool = eligibleQuestions(questions, filters, {
    bookmarks: progress.bookmarks,
    practice: progress.practice,
    attempt,
  });
  const byId = new Map(questions.map((q) => [q.id, q]));

  const start = (ids: string[], seed: string) => {
    setRun({ ids, seed, index: 0, answers: {}, checked: [], done: false });
    trackEvent("practice_started", { certification: certificationId });
  };

  if (!run) {
    const set = <K extends keyof PracticeFilters>(key: K, value: PracticeFilters[K]) =>
      setFilters((f) => ({ ...f, [key]: value }));
    const select = (
      label: string,
      value: string,
      onChange: (v: string) => void,
      options: [string, string][],
    ) => (
      <label className="block text-sm font-medium">
        {label}
        <select className="field mt-1.5 w-full" value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map(([v, text]) => (
            <option key={v} value={v}>
              {text}
            </option>
          ))}
        </select>
      </label>
    );
    return (
      <form
        className="card p-5 sm:p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const seed = createSeed();
          start(buildSession(pool, filters, seed), seed);
        }}
      >
        <h2 className="text-lg font-semibold">Set up a practice session</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {select("Domain", filters.domain, (v) => set("domain", v), [
            ["all", "All domains"],
            ...domains.map((d): [string, string] => [d.id, d.name]),
          ])}
          {select("Difficulty", filters.difficulty, (v) => set("difficulty", v), [
            ["all", "Any difficulty"],
            ["easy", "Easy"],
            ["medium", "Medium"],
            ["hard", "Hard"],
          ])}
          {select("Questions from", filters.source, (v) => set("source", v as PracticeSource), [
            ["all", "The whole question bank"],
            ["bookmarked", "My bookmarks"],
            ["incorrect", "Ones I last answered incorrectly"],
            ...(attemptId ? ([["attempt", "Missed in my mock exam"]] as [string, string][]) : []),
          ])}
          {select("Session length", String(filters.count), (v) => set("count", Number(v)), [
            ...lengths
              .filter((n) => n < pool.length || n === filters.count)
              .map((n): [string, string] => [String(n), `${n} questions`]),
            [String(ALL), "All matching questions"],
          ])}
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-[var(--accent)]"
            checked={filters.randomize}
            onChange={(e) => set("randomize", e.target.checked)}
          />
          Randomize question order
        </label>
        <p className="mt-4 text-sm text-muted" role="status">
          {hydrated
            ? `${pool.length} matching question${pool.length === 1 ? "" : "s"}. This session will have ${Math.min(pool.length, filters.count)}.`
            : "Loading your progress…"}
        </p>
        <button
          type="submit"
          className={button("primary", "lg", "mt-4")}
          disabled={!hydrated || pool.length === 0}
        >
          Start practice
        </button>
      </form>
    );
  }

  const asked = run.ids.flatMap((id) => byId.get(id) ?? []);

  if (run.done) {
    const results = asked.filter((q) => run.checked.includes(q.id));
    const missed = results.filter((q) => gradeQuestion(q, run.answers[q.id]) !== "correct");
    return (
      <div className="card p-6">
        <h2 className="text-lg font-semibold">Session complete</h2>
        <p className="mt-2 text-2xl font-semibold tabular-nums" role="status">
          {results.length - missed.length} of {results.length} correct
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {missed.length > 0 && (
            <button
              type="button"
              className={button("primary")}
              onClick={() =>
                start(
                  missed.map((q) => q.id),
                  createSeed(),
                )
              }
            >
              Retry {missed.length} incorrect
            </button>
          )}
          <button type="button" className={button("secondary")} onClick={() => setRun(null)}>
            New session
          </button>
        </div>
        <AdSlot placement="practice" />
      </div>
    );
  }

  const question = asked[run.index]!;
  const answer = run.answers[question.id] ?? [];
  const checked = run.checked.includes(question.id);
  const scenario = scenarios.find((s) => s.id === question.scenarioId);
  const bookmarked = progress.bookmarks.includes(question.id);
  const ready = answer.length === requiredSelections(question);
  const last = run.index === asked.length - 1;

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold" role="status">
          Question {run.index + 1} of {asked.length}
          <span className="chip chip-accent">{domains.find((d) => d.id === question.domainId)?.name}</span>
          <span className="chip">{question.difficulty}</span>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className={button("secondary", "sm")}
            aria-pressed={bookmarked}
            onClick={() => toggleBookmark(question.id)}
          >
            <Bookmark aria-hidden="true" className={`size-4 ${bookmarked ? "fill-current text-warn" : ""}`} />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <button
            type="button"
            className={button("ghost", "sm")}
            onClick={() => setRun({ ...run, done: true })}
          >
            End session
          </button>
        </div>
      </div>
      <progress
        className="exam-progress rounded-none"
        value={run.checked.length}
        max={asked.length}
        aria-label="Questions checked"
      />
      <div className="p-5 sm:p-7">
        {scenario && (
          <details key={scenario.id} className="mb-5 rounded-md border border-line p-4 text-sm" open>
            <summary className="font-semibold">Scenario</summary>
            <div className="mt-3">
              <ScenarioPanel scenario={scenario} />
            </div>
          </details>
        )}
        <QuestionView
          key={question.id}
          question={question}
          answer={answer}
          seed={run.seed}
          reveal={checked}
          onChange={(next) => setRun({ ...run, answers: { ...run.answers, [question.id]: next } })}
        />
        <div className="mt-6 flex justify-end gap-3">
          {!checked ? (
            <button
              type="button"
              className={button("primary")}
              disabled={!ready}
              onClick={() => {
                recordPractice(
                  certificationId,
                  question.domainId,
                  question.id,
                  gradeQuestion(question, answer) === "correct",
                );
                setRun({ ...run, checked: [...run.checked, question.id] });
              }}
            >
              Check answer
            </button>
          ) : (
            <button
              type="button"
              className={button("primary")}
              onClick={() => {
                if (last) trackEvent("practice_completed", { certification: certificationId });
                setRun(last ? { ...run, done: true } : { ...run, index: run.index + 1 });
                window.scrollTo({ top: 0 });
              }}
            >
              {last ? "Finish session" : "Next question"}
            </button>
          )}
        </div>
        {checked && <AdSlot placement="practice" />}
      </div>
    </div>
  );
}
