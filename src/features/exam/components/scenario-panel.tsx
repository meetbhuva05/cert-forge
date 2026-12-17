import type { Scenario } from "@/lib/validation/schemas";
import { Exhibits } from "./exhibits";

export function ScenarioPanel({ scenario, context }: { scenario?: Scenario; context?: string }) {
  if (!scenario) {
    return (
      <p className="leading-relaxed">
        {context ?? "This question has no shared scenario. Everything you need is in the question."}
      </p>
    );
  }
  // Exam style: requirements and constraints sit inside the prose, so the reader has to find them.
  const briefing = [scenario.context, ...scenario.requirements, ...scenario.constraints].join(" ");
  return (
    <div className="max-w-prose">
      <p className="chip chip-accent scenario-label">Scenario</p>
      <h2 className="mt-2 text-xl font-semibold">{scenario.title}</h2>
      <p className="mt-4 leading-relaxed">{briefing}</p>
      <Exhibits items={scenario.exhibits} />
    </div>
  );
}
