"use client";

import { CircleCheck, CircleX, ExternalLink } from "lucide-react";
import { useId, useMemo } from "react";
import { gradeQuestion, requiredSelections } from "@/lib/scoring/score";
import type { Question } from "@/lib/validation/schemas";
import type { Answer } from "@/types/content";
import { seededShuffle } from "../utils/order";
import { toggleSelection } from "../utils/status";
import { Exhibits } from "./exhibits";

interface Props {
  question: Question;
  answer: Answer;
  /** Keeps option order stable for a given exam or practice session. */
  seed: string;
  onChange?: (answer: Answer) => void;
  /** Show correctness and explanations. Never used during a timed exam. */
  reveal?: boolean;
}

const words = ["", "one", "two", "three", "four", "five"];

export function instructionFor(question: Question) {
  if (question.type === "matching") return "Choose a match for every item.";
  const count = requiredSelections(question);
  return count > 1 ? `Select ${words[count] ?? count} answers.` : "Select one answer.";
}

function Verdict({ correct, chosen }: { correct: boolean; chosen: boolean }) {
  if (!correct && !chosen) return null;
  const Icon = correct ? CircleCheck : CircleX;
  const label = correct ? (chosen ? "Correct, your answer" : "Correct answer") : "Your answer, incorrect";
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold ${correct ? "text-good" : "text-bad"}`}
    >
      <Icon aria-hidden="true" className="size-4" />
      {label}
    </span>
  );
}

export function QuestionView({ question, answer, seed, onChange, reveal = false }: Props) {
  const name = useId();
  const limit = requiredSelections(question);
  const options = useMemo(() => {
    if (question.type === "matching") return [];
    return question.type === "yes-no"
      ? question.options
      : seededShuffle(question.options, `${seed}:${question.id}`);
  }, [question, seed]);
  const locked = reveal || !onChange;

  return (
    <div>
      <p className="whitespace-pre-line text-base font-medium leading-relaxed">{question.prompt}</p>
      <Exhibits items={question.exhibits} />
      {question.type === "matching" ? (
        <fieldset className="mt-5 space-y-3">
          <legend className="mb-2 text-sm text-muted">{instructionFor(question)}</legend>
          {question.items.map((item) => {
            const chosen = answer.find((a) => a.startsWith(`${item.id}:`))?.split(":")[1] ?? "";
            const expected = question.matches[item.id];
            return (
              <div key={item.id} className="rounded-md border border-line p-3">
                <label className="block text-sm font-medium" htmlFor={`${name}-${item.id}`}>
                  {item.text}
                </label>
                <select
                  id={`${name}-${item.id}`}
                  className="field mt-2 w-full"
                  value={chosen}
                  disabled={locked}
                  onChange={(e) =>
                    onChange?.([
                      ...answer.filter((a) => !a.startsWith(`${item.id}:`)),
                      ...(e.target.value ? [`${item.id}:${e.target.value}`] : []),
                    ])
                  }
                >
                  <option value="">Choose a match</option>
                  {question.targets.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.text}
                    </option>
                  ))}
                </select>
                {reveal && (
                  <p className="mt-2 text-sm text-muted">
                    <span className={`font-semibold ${chosen === expected ? "text-good" : "text-bad"}`}>
                      {chosen === expected ? "Correct. " : "Incorrect. "}
                    </span>
                    Correct match: {question.targets.find((t) => t.id === expected)?.text}. {item.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </fieldset>
      ) : (
        <fieldset className="mt-5">
          <legend className="mb-3 text-sm text-muted">
            {instructionFor(question)}
            {limit > 1 && !reveal && ` (${answer.length} of ${limit} selected)`}
          </legend>
          <div className="space-y-2.5">
            {options.map((option) => {
              const checked = answer.includes(option.id);
              const correct = question.correctOptionIds.includes(option.id);
              const tone = reveal
                ? correct
                  ? "border-good bg-good-soft"
                  : checked
                    ? "border-bad bg-bad-soft"
                    : "border-line"
                : checked
                  ? "border-accent bg-accent-soft"
                  : "border-line hover:border-line-strong";
              const full = limit > 1 && !checked && answer.length >= limit;
              return (
                <label
                  key={option.id}
                  className={`flex gap-3 rounded-md border p-3.5 text-sm leading-relaxed ${tone} ${locked ? "" : "cursor-pointer"}`}
                >
                  <input
                    type={limit > 1 ? "checkbox" : "radio"}
                    name={name}
                    className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                    checked={checked}
                    disabled={locked}
                    aria-disabled={full || undefined}
                    onChange={() => onChange?.(toggleSelection(answer, option.id, limit))}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block">{option.text}</span>
                    {reveal && (
                      <span className="mt-2 block">
                        <Verdict correct={correct} chosen={checked} />
                        <span className="mt-1 block text-muted">{option.explanation}</span>
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      {reveal && <Explanation question={question} answer={answer} />}
    </div>
  );
}

function Explanation({ question, answer }: { question: Question; answer: Answer }) {
  const outcome = gradeQuestion(question, answer);
  return (
    <section className="mt-6 rounded-md border border-line bg-subtle p-4 text-sm leading-relaxed">
      <p
        className={`font-semibold ${outcome === "correct" ? "text-good" : outcome === "incorrect" ? "text-bad" : "text-warn"}`}
      >
        {outcome === "correct"
          ? "You answered correctly."
          : outcome === "incorrect"
            ? "Not quite."
            : "You did not answer this question."}
      </p>
      <h3 className="mt-3 font-semibold">Why this is the best answer</h3>
      <p className="mt-1">{question.explanation}</p>
      <h3 className="mt-3 font-semibold">Documentation</h3>
      <ul className="mt-1 space-y-1">
        {question.references.map((ref) => (
          <li key={ref.url}>
            <a
              className="link inline-flex items-center gap-1"
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {ref.title}
              <ExternalLink aria-hidden="true" className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
