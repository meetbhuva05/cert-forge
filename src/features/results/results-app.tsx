"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdSlot } from "@/components/ads/ad-slot";
import { button } from "@/components/ui/button";
import { gradeQuestion, percentOf, rankTallies, type Outcome } from "@/lib/scoring/score";
import type { Domain, Question, Scenario } from "@/lib/validation/schemas";
import { QuestionView } from "@/features/exam/components/question-view";
import { ScenarioPanel } from "@/features/exam/components/scenario-panel";
import { useHydratedProgress, useProgressStore } from "@/features/exam/store/progress-store";
import { formatDuration } from "@/features/exam/utils/timer";
import { Performance } from "./performance";

interface Props {
  certification: { id: string; slug: string };
  exam: { id: string; title: string };
  basePath: string;
  domains: Domain[];
  questions: Question[];
  scenarios: Scenario[];
}

const outcomeLabel: Record<Outcome, string> = {
  correct: "Correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};
const outcomeTone: Record<Outcome, string> = {
  correct: "text-good",
  incorrect: "text-bad",
  unanswered: "text-warn",
};
const shortName = (name: string) => name.split(/[,&]| and /)[0]!.trim();

export function ResultsApp({ certification, exam, basePath, domains, questions, scenarios }: Props) {
  const hydrated = useHydratedProgress();
  const attempts = useProgressStore((s) => s.progress.attempts);
  const [requested, setRequested] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | Outcome>("all");
  useEffect(() => {
    // Read after mount: the static page has no knowledge of the query string.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRequested(new URLSearchParams(window.location.search).get("attempt"));
  }, []);

  if (!hydrated)
    return (
      <p role="status" className="container-page py-16 text-muted">
        Loading your results…
      </p>
    );

  const mine = attempts.filter((a) => a.examId === exam.id && a.certId === certification.id);
  const attempt = mine.find((a) => a.id === requested) ?? mine[0];
  if (!attempt) {
    return (
      <div className="container-page py-16">
        <h1 className="text-2xl font-semibold">No results yet</h1>
        <p className="mt-2 text-muted">
          Results are stored in this browser. Finish {exam.title} to see them here.
        </p>
        <a href={`${basePath}session/`} className={button("primary", "md", "mt-6")}>
          Start the exam
        </a>
      </div>
    );
  }

  const { summary } = attempt;
  const byId = new Map(questions.map((q) => [q.id, q]));
  const asked = attempt.questionIds.flatMap((id) => byId.get(id) ?? []);
  const domainRows = domains.flatMap((d) => {
    const tally = summary.byDomain[d.id];
    return tally ? [{ id: d.id, name: d.name, short: shortName(d.name), ...tally }] : [];
  });
  const difficultyRows = (["easy", "medium", "hard"] as const).flatMap((level) => {
    const tally = summary.byDifficulty[level];
    return tally ? [{ id: level, name: level[0]!.toUpperCase() + level.slice(1), ...tally }] : [];
  });
  const topicName = (key: string) => {
    const [domainId, objectiveId] = key.split("/");
    return domains.find((d) => d.id === domainId)?.objectives.find((o) => o.id === objectiveId)?.name ?? key;
  };
  const ranked = rankTallies(summary.byObjective);
  const weakest = ranked.filter((t) => t.percent < 100).slice(0, 4);
  const strongest = [...ranked]
    .reverse()
    .filter((t) => t.percent === 100)
    .slice(0, 4);
  const focus = rankTallies(summary.byDomain).find((t) => t.percent < 100);
  const focusDomain = domains.find((d) => d.id === focus?.id);
  const practicePath = `/certifications/${certification.slug}/practice/`;
  const rows = asked.map((question, number) => ({
    question,
    number: number + 1,
    outcome: gradeQuestion(question, attempt.answers[question.id]),
  }));
  const missed = rows.filter((r) => r.outcome !== "correct").length;
  const shown = rows.filter((row) => filter === "all" || row.outcome === filter);

  return (
    <div className="container-page py-10">
      <p className="eyebrow">{exam.title}</p>
      <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Your results</h1>
      <p className="mt-2 text-muted">
        {new Date(attempt.submittedAt).toLocaleString()}{" "}
        {attempt.autoSubmitted && "· Submitted automatically when time expired"}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Practice score", `${summary.percent}%`],
          ["Correct", summary.correct],
          ["Incorrect", summary.incorrect],
          ["Unanswered", summary.unanswered],
          ["Time taken", formatDuration(attempt.timeTakenMs)],
        ].map(([label, value], i) => (
          <div key={label} className={`card p-4 ${i === 0 ? "border-accent max-md:col-span-2" : ""}`}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">
        The practice score is the percentage of questions answered correctly. It is not Anthropic&apos;s
        scaled score and does not predict a pass or fail result.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {missed > 0 && (
          <Link href={`${practicePath}?attempt=${attempt.id}`} className={button("primary")}>
            Retry {missed} missed
          </Link>
        )}
        <a href={`${basePath}session/`} className={button("secondary")}>
          Retake exam
        </a>
        <a href="#review" className={button("secondary")}>
          Review all answers
        </a>
        <Link href="/dashboard/" className={button("ghost")}>
          Return to dashboard
        </Link>
      </div>

      <h2 className="mt-10 text-xl font-semibold">Performance</h2>
      <p className="mt-2 text-muted">
        {focusDomain
          ? `Your lowest domain was ${focusDomain.name} at ${focus!.percent}% of ${focus!.total} question${focus!.total === 1 ? "" : "s"}.`
          : "You answered every question in every domain correctly."}
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Performance caption="By domain" rows={domainRows} />
        <Performance caption="By difficulty" rows={difficultyRows} chart={false} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {[
          { title: "Weakest topics", list: weakest, empty: "No weak topics in this attempt." },
          { title: "Strongest topics", list: strongest, empty: "No topic was answered fully correctly yet." },
        ].map((block) => (
          <section key={block.title} className="card p-5">
            <h3 className="font-semibold">{block.title}</h3>
            {block.list.length === 0 && <p className="mt-2 text-sm text-muted">{block.empty}</p>}
            <ul className="mt-2 space-y-1.5 text-sm">
              {block.list.map((t) => (
                <li key={t.id} className="flex justify-between gap-3">
                  <span>{topicName(t.id)}</span>
                  <span className="shrink-0 tabular-nums text-muted">
                    {percentOf(summary.byObjective[t.id]!)}% of {t.total}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {focusDomain && (
        <section className="card mt-4 flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h3 className="font-semibold">Recommended next session</h3>
            <p className="text-sm text-muted">
              Practice {focusDomain.name} with explanations after each answer.
            </p>
          </div>
          <Link href={`${practicePath}?domain=${focusDomain.id}`} className={button("secondary")}>
            Practice this domain
          </Link>
        </section>
      )}

      <AdSlot placement="results" />

      <section id="review" className="mt-10 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Answer review</h2>
          <label className="flex items-center gap-2 text-sm">
            Show
            <select
              className="field"
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
            >
              <option value="all">All questions</option>
              <option value="incorrect">Incorrect</option>
              <option value="unanswered">Unanswered</option>
              <option value="correct">Correct</option>
            </select>
          </label>
        </div>
        {shown.length === 0 && <p className="mt-4 text-muted">No questions match this filter.</p>}
        <div className="mt-4 space-y-3">
          {shown.map(({ question, number, outcome }) => (
            <ReviewItem
              key={question.id}
              question={question}
              number={number}
              outcome={outcome}
              answer={attempt.answers[question.id] ?? []}
              seed={attempt.seed}
              scenario={scenarios.find((s) => s.id === question.scenarioId)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

interface ReviewProps {
  question: Question;
  number: number;
  outcome: Outcome;
  answer: string[];
  seed: string;
  scenario?: Scenario;
}

function ReviewItem({ question, number, outcome, answer, seed, scenario }: ReviewProps) {
  const [open, setOpen] = useState(false);
  const bookmarked = useProgressStore((s) => s.progress.bookmarks.includes(question.id));
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark);
  return (
    <details className="card" onToggle={(e) => e.target === e.currentTarget && setOpen(e.currentTarget.open)}>
      <summary className="flex flex-wrap items-baseline gap-x-3 gap-y-1 p-4">
        <span className="font-semibold">Question {number}</span>
        <span className={`text-sm font-semibold ${outcomeTone[outcome]}`}>{outcomeLabel[outcome]}</span>
        <span className="line-clamp-1 w-full text-sm text-muted">{question.prompt}</span>
      </summary>
      {open && (
        <div className="border-t border-line p-4">
          {scenario && (
            <details className="mb-4 rounded-md border border-line p-3 text-sm">
              <summary className="font-medium">Scenario: {scenario.title}</summary>
              <div className="mt-3">
                <ScenarioPanel scenario={scenario} />
              </div>
            </details>
          )}
          <QuestionView question={question} answer={answer} seed={seed} reveal />
          <button
            type="button"
            className={button("secondary", "sm", "mt-4")}
            aria-pressed={bookmarked}
            onClick={() => toggleBookmark(question.id)}
          >
            {bookmarked ? "Remove bookmark" : "Bookmark question"}
          </button>
        </div>
      )}
    </details>
  );
}
