import { Bookmark, Check } from "lucide-react";
import { navigatorState } from "../utils/status";

interface Props {
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, string[]>;
  flagged: string[];
  onSelect: (index: number) => void;
}

/** Status is carried by icon, border style and label as well as color. */
export function Navigator({ questionIds, currentIndex, answers, flagged, onSelect }: Props) {
  return (
    <div>
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2">
        {questionIds.map((id, index) => {
          const state = navigatorState(
            index,
            currentIndex,
            Boolean(answers[id]?.length),
            flagged.includes(id),
          );
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-label={state.label}
                aria-current={state.current ? "step" : undefined}
                className={`relative grid h-11 w-full place-items-center rounded-md border text-sm font-medium ${
                  state.status === "answered"
                    ? "border-accent bg-accent-soft"
                    : "border-dashed border-line-strong"
                } ${state.current ? "outline-2 outline-offset-1 outline-fg" : ""}`}
              >
                {index + 1}
                {state.status === "answered" && (
                  <Check aria-hidden="true" className="absolute bottom-0.5 right-0.5 size-3 text-accent" />
                )}
                {state.flagged && (
                  <Bookmark
                    aria-hidden="true"
                    className="absolute -right-1 -top-1 size-3.5 fill-current text-warn"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <ul aria-label="Legend" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3.5 rounded-sm outline-2 outline-fg" /> Current
        </li>
        <li className="flex items-center gap-1.5">
          <Check aria-hidden="true" className="size-3.5 text-accent" /> Answered (solid border)
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3.5 rounded-sm border border-dashed border-line-strong" />{" "}
          Unanswered (dashed border)
        </li>
        <li className="flex items-center gap-1.5">
          <Bookmark aria-hidden="true" className="size-3.5 fill-current text-warn" /> Marked for review
        </li>
      </ul>
    </div>
  );
}
