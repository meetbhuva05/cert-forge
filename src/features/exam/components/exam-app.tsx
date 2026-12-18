"use client";

import { Bookmark, ChevronLeft, ChevronRight, Grid3x3, Eraser, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/components/analytics/track";
import { button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { sessionKey } from "@/lib/storage/schema";
import type { Exam, Question, Scenario } from "@/lib/validation/schemas";
import { useHydratedProgress, useProgressStore } from "../store/progress-store";
import { drawBalanced, lastSeenFrom } from "../utils/draw";
import { isExpired } from "../utils/timer";
import { Navigator } from "./navigator";
import { QuestionView } from "./question-view";
import { ScenarioPanel } from "./scenario-panel";
import { SplitPane } from "./split-pane";
import { Timer } from "./timer";

export interface ExamAppProps {
  certification: { id: string; name: string; code: string };
  basePath: string;
  exam: Exam;
  /** Only needed for drawn exams: the weighting a fresh draw follows. */
  domains: { id: string; weight: number }[];
  questions: Question[];
  scenarios: Scenario[];
}

export function ExamApp({ certification, basePath, exam, domains, questions, scenarios }: ExamAppProps) {
  const router = useRouter();
  const hydrated = useHydratedProgress();
  const key = sessionKey(certification.id, exam.id);
  const session = useProgressStore((s) => s.progress.sessions[key]);
  const issue = useProgressStore((s) => s.issue);
  const { startExam, setAnswer, toggleFlag, goTo, submitExam, discardSession } = useProgressStore.getState();

  const [tab, setTab] = useState<"left" | "right">("right");
  const [dialog, setDialog] = useState<"navigator" | "end" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const leftRef = useRef<HTMLElement>(null);
  const rightRef = useRef<HTMLElement>(null);
  const resumeTracked = useRef(false);

  const finish = useCallback(
    (auto: boolean) => {
      const attempt = submitExam(key, questions, auto);
      if (!attempt) return;
      setSubmitted(true);
      trackEvent("mock_exam_completed", { certification: certification.id, exam: exam.id });
      router.replace(`${basePath}results/?attempt=${attempt.id}`);
    },
    [submitExam, key, questions, certification.id, exam.id, router, basePath],
  );

  // A session that expired while the page was closed is submitted as of its deadline.
  useEffect(() => {
    if (!hydrated || resumeTracked.current) return;
    resumeTracked.current = true;
    const existing = useProgressStore.getState().progress.sessions[key];
    if (!existing) return;
    // Deferred so submitting does not update state synchronously inside the effect.
    if (isExpired(existing.deadline, Date.now())) queueMicrotask(() => finish(true));
    else trackEvent("exam_resumed", { certification: certification.id, exam: exam.id });
  }, [hydrated, key, finish, certification.id, exam.id]);

  const index = session?.currentIndex ?? 0;
  useEffect(() => {
    leftRef.current?.scrollTo?.(0, 0);
    rightRef.current?.scrollTo?.(0, 0);
  }, [index]);

  if (submitted || !hydrated) {
    return (
      <p role="status" className="grid min-h-dvh place-items-center text-muted">
        {submitted ? "Submitting your exam…" : "Loading your progress…"}
      </p>
    );
  }

  const warning = issue && (
    <p role="alert" className="flex items-center gap-2 bg-warn-soft px-4 py-2 text-sm text-warn">
      <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
      {issue === "corrupt"
        ? "Saved progress could not be read, so a fresh record was started."
        : "Progress cannot be saved in this browser. Keep this tab open until you finish."}
    </p>
  );

  // Exam definitions can change between visits; a session that no longer matches cannot be continued.
  const byId = new Map(questions.map((q) => [q.id, q]));
  const stale = session && session.questionIds.some((id) => !byId.has(id));

  if (!session || stale) {
    return (
      <main id="main" className="mx-auto max-w-2xl px-5 py-12">
        {warning}
        <p className="eyebrow">{certification.name}</p>
        <h1 className="mt-2 text-2xl font-semibold">{exam.title}</h1>
        <dl className="card mt-6 grid grid-cols-2 gap-4 p-5 text-sm">
          <div>
            <dt className="text-muted">Questions</dt>
            <dd className="text-lg font-semibold">{exam.questionCount}</dd>
          </div>
          <div>
            <dt className="text-muted">Time limit</dt>
            <dd className="text-lg font-semibold">{exam.durationMinutes} minutes</dd>
          </div>
        </dl>
        <ul className="mt-6 list-disc space-y-2 pl-5 leading-relaxed">
          {exam.draw && (
            <li>
              Every start draws a new set that follows the exam weighting, preferring questions you have not
              seen or saw longest ago.
            </li>
          )}
          <li>The timer starts when you begin and keeps running if you close the tab.</li>
          <li>Progress is saved in this browser. You can return and resume before time runs out.</li>
          <li>Correct answers and explanations are shown only after you submit.</li>
          <li>Keyboard, while focus is in the question panel: N next, P previous, F mark for review.</li>
        </ul>
        {stale && (
          <p className="mt-4 text-warn">
            This exam has been updated since you started it, so the earlier session cannot be resumed.
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            className={button("primary", "lg")}
            onClick={() => {
              if (stale) discardSession(key);
              const ids = exam.draw
                ? drawBalanced(
                    questions,
                    domains,
                    exam.draw.count,
                    lastSeenFrom(useProgressStore.getState().progress.attempts, certification.id),
                  )
                : exam.questionIds;
              startExam(certification.id, exam.id, ids, exam.durationMinutes);
              trackEvent("mock_exam_started", { certification: certification.id, exam: exam.id });
            }}
          >
            Begin exam
          </button>
          <Link href={basePath} className={button("secondary", "lg")}>
            Back
          </Link>
        </div>
      </main>
    );
  }

  const ids = session.questionIds;
  const question = byId.get(ids[index]!)!;
  const scenario = scenarios.find((s) => s.id === question.scenarioId);
  const answer = session.answers[question.id] ?? [];
  const flagged = session.flagged.includes(question.id);
  const answered = ids.filter((id) => session.answers[id]?.length).length;
  const unanswered = ids.length - answered;

  const onKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (event.ctrlKey || event.metaKey || event.altKey || target.tagName === "SELECT") return;
    const pressed = event.key.toLowerCase();
    if (pressed === "n") goTo(key, index + 1);
    else if (pressed === "p") goTo(key, index - 1);
    else if (pressed === "f") toggleFlag(key, question.id);
  };

  return (
    <main id="main" className="flex h-dvh flex-col">
      <header className="border-b border-line bg-surface px-3 py-2 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">
              {certification.code} · {exam.title}
            </h1>
            <p className="text-xs text-muted" aria-live="polite">
              Question {index + 1} of {ids.length} · {answered} answered
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Timer key={session.deadline} deadline={session.deadline} onExpire={() => finish(true)} />
            <button
              type="button"
              className={button("secondary", "sm")}
              aria-pressed={flagged}
              onClick={() => toggleFlag(key, question.id)}
            >
              <Bookmark aria-hidden="true" className={`size-4 ${flagged ? "fill-current text-warn" : ""}`} />
              <span className="max-sm:sr-only">{flagged ? "Marked" : "Mark for review"}</span>
            </button>
            <button
              type="button"
              className={button("secondary", "sm")}
              onClick={() => setDialog("navigator")}
            >
              <Grid3x3 aria-hidden="true" className="size-4" />
              <span className="max-sm:sr-only">Navigator</span>
            </button>
            <button type="button" className={button("danger", "sm")} onClick={() => setDialog("end")}>
              End exam
            </button>
          </div>
        </div>
        <progress
          className="exam-progress mt-2"
          value={answered}
          max={ids.length}
          aria-label="Questions answered"
        />
      </header>
      {warning}
      <div
        className={`grid grid-cols-2 border-b border-line bg-surface lg:hidden ${!scenario && !question.context ? "hidden" : ""}`}
      >
        {(["left", "right"] as const).map((side) => (
          <button
            key={side}
            type="button"
            aria-pressed={tab === side}
            onClick={() => setTab(side)}
            className={`min-h-11 border-b-2 text-sm font-medium ${tab === side ? "border-accent" : "border-transparent text-muted"}`}
          >
            {side === "left" ? "Scenario" : "Question"}
          </button>
        ))}
      </div>
      <SplitPane
        single={!scenario && !question.context}
        active={tab}
        leftRef={leftRef}
        rightRef={rightRef}
        leftLabel="Scenario"
        rightLabel="Question"
        left={<ScenarioPanel scenario={scenario} context={question.context} />}
        right={
          <div className="w-full max-w-2xl" onKeyDown={onKeyDown}>
            <h2 className="chip chip-accent mb-3">Question {index + 1}</h2>
            <QuestionView
              key={question.id}
              question={question}
              answer={answer}
              seed={session.seed}
              onChange={(next) => setAnswer(key, question.id, next)}
            />
          </div>
        }
      />
      <footer className="flex items-center justify-between gap-2 border-t border-line bg-surface px-3 py-2.5 sm:px-5">
        <button
          type="button"
          className={button("secondary")}
          disabled={index === 0}
          onClick={() => goTo(key, index - 1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Previous
        </button>
        <button
          type="button"
          className={button("ghost")}
          disabled={answer.length === 0}
          onClick={() => setAnswer(key, question.id, [])}
        >
          <Eraser aria-hidden="true" className="size-4" />
          <span className="whitespace-nowrap">
            <span className="max-sm:sr-only">Clear answer</span>
            <span aria-hidden="true" className="sm:hidden">
              Clear
            </span>
          </span>
        </button>
        {index === ids.length - 1 ? (
          <button type="button" className={button("primary")} onClick={() => setDialog("end")}>
            Finish
          </button>
        ) : (
          <button type="button" className={button("primary")} onClick={() => goTo(key, index + 1)}>
            Next
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        )}
      </footer>

      <Dialog open={dialog === "navigator"} onClose={() => setDialog(null)} title="Question navigator">
        <div className="mt-4 max-h-[60dvh] overflow-y-auto p-1">
          <Navigator
            questionIds={ids}
            currentIndex={index}
            answers={session.answers}
            flagged={session.flagged}
            onSelect={(next) => {
              goTo(key, next);
              setTab("right");
              setDialog(null);
            }}
          />
        </div>
        <div className="mt-5 flex justify-end">
          <button type="button" className={button("secondary")} onClick={() => setDialog(null)}>
            Close
          </button>
        </div>
      </Dialog>

      <Dialog open={dialog === "end"} onClose={() => setDialog(null)} title="End and submit this exam?">
        <p className="mt-3 text-sm leading-relaxed">You cannot change answers after submitting.</p>
        <p className={`mt-3 text-sm font-medium ${unanswered ? "text-warn" : "text-good"}`}>
          {unanswered
            ? `${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered.`
            : "Every question has an answer."}
          {session.flagged.length > 0 && ` ${session.flagged.length} marked for review.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className={button("secondary")} onClick={() => setDialog(null)}>
            Keep working
          </button>
          <button type="button" className={button("primary")} onClick={() => finish(false)}>
            Submit exam
          </button>
        </div>
      </Dialog>
    </main>
  );
}
