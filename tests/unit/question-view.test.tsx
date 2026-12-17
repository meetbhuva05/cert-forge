import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { QuestionView } from "@/features/exam/components/question-view";
import type { Question } from "@/lib/validation/schemas";
import { matching, multiple } from "./fixtures";

function Harness({ question, reveal }: { question: Question; reveal?: boolean }) {
  const [answer, setAnswer] = useState<string[]>([]);
  return (
    <>
      <QuestionView question={question} answer={answer} seed="s" onChange={setAnswer} reveal={reveal} />
      <output>{[...answer].sort().join(",")}</output>
    </>
  );
}

describe("QuestionView", () => {
  it("answers matching questions with labelled selects instead of drag and drop", async () => {
    render(<Harness question={matching} />);
    await userEvent.selectOptions(screen.getByLabelText("First item"), "t2");
    await userEvent.selectOptions(screen.getByLabelText("Second item"), "t1");
    expect(screen.getByRole("status").textContent).toBe("i1:t2,i2:t1");
  });

  it("supports keyboard multi-select up to the limit", async () => {
    render(<Harness question={multiple} />);
    const boxes = screen.getAllByRole("checkbox");
    boxes[0]!.focus();
    await userEvent.keyboard(" ");
    await userEvent.click(boxes[1]!);
    await userEvent.click(boxes[2]!);
    expect(screen.getByRole("status").textContent!.split(",")).toHaveLength(2);
  });

  it("shows no correctness hints until revealed", () => {
    render(<Harness question={multiple} />);
    expect(screen.queryByText(/correct answer/i)).toBeNull();
    expect(screen.queryByText("About a")).toBeNull();
  });
});
