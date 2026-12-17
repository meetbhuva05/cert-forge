"use client";

import { useState } from "react";
import { button } from "@/components/ui/button";
import type { Question } from "@/lib/validation/schemas";
import { QuestionView } from "@/features/exam/components/question-view";

/** A working sample built from the same component the exam uses. */
export function ExamPreview({
  question,
  scenarioTitle,
  label,
}: {
  question: Question;
  scenarioTitle: string;
  label: string;
}) {
  const [answer, setAnswer] = useState<string[]>([]);
  const [reveal, setReveal] = useState(false);
  return (
    <div className="card overflow-hidden shadow-(--shadow-lift)">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-subtle px-4 py-2.5 text-xs">
        <span className="chip chip-accent">{label}</span>
        <span className="text-muted">Sample question · {scenarioTitle}</span>
      </div>
      <div
        className="max-h-[30rem] overflow-y-auto p-5"
        tabIndex={0}
        role="region"
        aria-label="Sample question"
      >
        <QuestionView
          question={question}
          answer={answer}
          seed="preview"
          reveal={reveal}
          onChange={setAnswer}
        />
      </div>
      <div className="flex justify-end gap-3 border-t border-line px-4 py-3">
        {reveal ? (
          <button
            type="button"
            className={button("secondary", "sm")}
            onClick={() => {
              setReveal(false);
              setAnswer([]);
            }}
          >
            Try again
          </button>
        ) : (
          <button
            type="button"
            className={button("primary", "sm")}
            disabled={answer.length === 0}
            onClick={() => setReveal(true)}
          >
            Check answer
          </button>
        )}
      </div>
    </div>
  );
}
