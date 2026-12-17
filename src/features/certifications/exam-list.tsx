"use client";

import Link from "next/link";
import { useState } from "react";
import { button } from "@/components/ui/button";
import { sessionKey } from "@/lib/storage/schema";
import type { Exam } from "@/lib/validation/schemas";
import { useHydratedProgress, useProgressStore } from "@/features/exam/store/progress-store";

interface Props {
  certificationId: string;
  basePath: string;
  typeLabel: string;
  exams: Exam[];
}

const stateLabel = {
  "in-progress": "In progress",
  completed: "Completed",
  "not-started": "Not started",
} as const;
const title = (value: string) => value[0]!.toUpperCase() + value.slice(1);

export function ExamList({ certificationId, basePath, typeLabel, exams }: Props) {
  const hydrated = useHydratedProgress();
  const sessions = useProgressStore((s) => s.progress.sessions);
  const attempts = useProgressStore((s) => s.progress.attempts);
  const [difficulty, setDifficulty] = useState("all");
  const [status, setStatus] = useState("all");

  const rows = exams.map((exam) => {
    const mine = attempts.filter((a) => a.certId === certificationId && a.examId === exam.id);
    const running = Boolean(sessions[sessionKey(certificationId, exam.id)]);
    return {
      exam,
      running,
      best: mine.length ? Math.max(...mine.map((a) => a.summary.percent)) : null,
      state: running
        ? ("in-progress" as const)
        : mine.length
          ? ("completed" as const)
          : ("not-started" as const),
    };
  });
  const shown = rows.filter(
    (r) =>
      (difficulty === "all" || r.exam.difficulty === difficulty) && (status === "all" || r.state === status),
  );
  const levels = [...new Set(exams.map((e) => e.difficulty))];

  return (
    <>
      <div className="flex flex-wrap gap-4">
        <label className="text-sm font-medium">
          Difficulty
          <select className="field ml-2" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="all">All</option>
            {levels.map((l) => (
              <option key={l} value={l}>
                {title(l)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Status
          <select className="field ml-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="not-started">Not started</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
      </div>
      {shown.length === 0 && (
        <p role="status" className="mt-6 text-muted">
          No mock exams match these filters.
        </p>
      )}
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {shown.map(({ exam, running, best, state }) => (
          <li key={exam.id} className="card card-hover flex flex-col p-5 sm:p-6">
            <p className="eyebrow">Mock exam {exam.number}</p>
            <h2 className="mt-1 text-lg font-semibold">{exam.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{exam.description}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {[
                ["Questions", exam.questionCount],
                ["Duration", `${exam.durationMinutes} min`],
                ["Difficulty", title(exam.difficulty)],
                ["Question types", typeLabel],
                ["Status", hydrated ? stateLabel[state] : "…"],
                ["Best score", best === null ? "–" : `${best}%`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              {/* Plain anchor: a full page load keeps third-party scripts out of the exam. */}
              <a href={`${basePath}${exam.id}/session/`} className={button("primary")}>
                {running ? "Resume exam" : "Start exam"}
              </a>
              <Link href={`${basePath}${exam.id}/`} className={button("secondary")}>
                Details
              </Link>
              {best !== null && (
                <Link href={`${basePath}${exam.id}/results/`} className={button("ghost")}>
                  Last result
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
