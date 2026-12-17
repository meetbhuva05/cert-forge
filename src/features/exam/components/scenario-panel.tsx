import { Lock, Target } from "lucide-react";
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
  const list = (title: string, items: string[], Icon: typeof Target) => (
    <div className="mt-4 rounded-xl border border-line bg-surface p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon aria-hidden="true" className="size-4 text-accent" />
        {title}
      </h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-accent">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="max-w-prose">
      <p className="chip chip-accent scenario-label">Scenario</p>
      <h2 className="mt-2 text-xl font-semibold">{scenario.title}</h2>
      <p className="mt-1 text-sm text-muted">{scenario.organization}</p>
      <p className="mt-4 leading-relaxed">{scenario.context}</p>
      {list("Business requirements", scenario.requirements, Target)}
      {list("Technical constraints", scenario.constraints, Lock)}
      <Exhibits items={scenario.exhibits} />
    </div>
  );
}
