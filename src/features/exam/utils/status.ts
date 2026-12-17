export type QuestionStatus = "answered" | "unanswered";
export interface NavigatorState {
  status: QuestionStatus;
  flagged: boolean;
  current: boolean;
  label: string;
}

export function navigatorState(
  index: number,
  currentIndex: number,
  answered: boolean,
  flagged: boolean,
): NavigatorState {
  const status = answered ? "answered" : "unanswered";
  const current = index === currentIndex;
  const label = [
    `Question ${index + 1}`,
    status,
    flagged ? "marked for review" : "",
    current ? "current question" : "",
  ]
    .filter(Boolean)
    .join(", ");
  return { status, flagged, current, label };
}

export const clampIndex = (index: number, length: number) =>
  Math.min(Math.max(index, 0), Math.max(length - 1, 0));

/** Next selection when an option is toggled. Multi-select is capped at the number the item asks for. */
export function toggleSelection(current: string[], optionId: string, limit: number): string[] {
  if (limit <= 1) return [optionId];
  if (current.includes(optionId)) return current.filter((id) => id !== optionId);
  return current.length >= limit ? current : [...current, optionId];
}
