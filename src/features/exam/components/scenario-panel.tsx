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
  const list = (title: string, items: string[]) => (
    <>
      <h3 className="mt-5 text-sm font-semibold">{title}</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
  return (
    <div className="max-w-prose">
      <h2 className="text-lg font-semibold">{scenario.title}</h2>
      <p className="mt-1 text-sm text-muted">{scenario.organization}</p>
      <p className="mt-4 leading-relaxed">{scenario.context}</p>
      {list("Business requirements", scenario.requirements)}
      {list("Technical constraints", scenario.constraints)}
      <Exhibits items={scenario.exhibits} />
    </div>
  );
}
