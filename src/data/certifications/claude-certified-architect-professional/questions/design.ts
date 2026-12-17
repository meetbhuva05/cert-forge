import { defineDomain } from "./define";

export default defineDomain("design", [
  {
    id: "claims-delegation",
    objective: "delegation",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "The sponsor wants the first release to remove as much adjuster data entry as it safely can. Every payment must remain attributable to a named person or an approved rule, and that condition ranks above the labour saving.\n\nWhich division of work should you recommend?",
    options: [
      [
        "tiered",
        true,
        "Claude extracts and drafts with cited clauses; approved rules pay small clean claims; adjusters decide the rest",
        "Delegation follows stakes and reversibility. Extraction is checkable, while release of money stays with a named person or an approved rule, which meets the attribution requirement.",
      ],
      [
        "all-human",
        false,
        "Claude transcribes documents; adjusters match each policy, write each recommendation and release each payment",
        "This is safe but ignores the goal of cutting adjuster effort. Policy matching with cited clauses is reasonable to delegate because a person can verify it.",
      ],
      [
        "claude-pays",
        false,
        "Claude extracts, decides and releases each payment; adjusters audit a random sample of the decisions every week",
        "Sampling after release cannot undo an irreversible payment, and a model decision is neither a named person nor an approved rule.",
      ],
      [
        "confidence",
        false,
        "Claude extracts and decides; it releases payments it rates as high confidence and escalates the others to adjusters",
        "Self-reported confidence is not a dependable control for an irreversible action, and it leaves no accountable approver.",
      ],
    ],
    why: "Assign each step by what happens if it is wrong. Reversible, verifiable work can be delegated; irreversible, accountable decisions need a person or an explicitly approved rule.",
    refs: ["agents"],
    version: 2,
  },
  {
    id: "claims-first-failure",
    objective: "e2e-evaluation",
    level: "hard",
    scenario: "claims-intake",
    prompt:
      "A proposal handles each claim inside the web request that receives the upload: one synchronous API call, the result written straight to the claims system, and logging of failures only. The design worked in a pilot with light, steady traffic.\n\nWhich weakness is likely to surface first at the morning peak?",
    options: [
      [
        "coupling",
        true,
        "Intake waits on model latency and rate limits, with no durable place to hold work",
        "Without a queue between intake and processing, throttling and slow responses become lost or failed submissions. This fails under load before anything else does.",
      ],
      [
        "context",
        false,
        "The context window fills as claims accumulate, with no step that clears earlier work",
        "Each claim is an independent request, so daily volume does not accumulate in context.",
      ],
      [
        "drift",
        false,
        "Model behaviour drifts over the day, with no step that recalibrates it between claims",
        "Requests are stateless. Processing volume does not change model behavior.",
      ],
      [
        "storage",
        false,
        "The claims system fills its storage, with no step that archives older extracted fields",
        "Nine thousand structured records a day is a small load and is not the constraint this design creates.",
      ],
    ],
    why: "Look for the component that has no way to absorb load. Decouple intake with a queue, process with bounded concurrency, honor retry guidance on throttling, and log successes as well as failures so gaps are visible.",
    refs: ["errors"],
    version: 2,
  },
  {
    id: "claims-pattern",
    objective: "pattern-selection",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "Every claim passes through the same four steps in the same order: classify, extract, validate against the policy, draft a recommendation. Auditors must be able to see where a claim failed, and the team prefers the least autonomy that does the job.\n\nWhich architecture should you choose?",
    options: [
      [
        "agent",
        false,
        "One autonomous agent holding all the tools, which chooses the order of work per claim",
        "Model-directed control flow adds variance, cost and audit difficulty when the steps never change.",
      ],
      [
        "workflow",
        true,
        "A code-run sequence of model calls, with programmatic checks between the stages",
        "The path is known in advance. A workflow with gates is predictable, testable per stage and easy to govern.",
      ],
      [
        "multi",
        false,
        "A team of peer agents, which negotiate the order of work and the recommendation",
        "Peer negotiation adds token cost and failure modes without a requirement that calls for it.",
      ],
      [
        "one-prompt",
        false,
        "One large prompt covering all four steps, which returns only the final recommendation",
        "Collapsing stages removes the checkpoints where malformed extraction could be caught and makes errors hard to localize.",
      ],
    ],
    why: "Use workflows where the steps are predictable and agents where the number and order of steps cannot be known ahead. Start with the simplest pattern that meets the requirements.",
    refs: ["agents"],
    version: 2,
  },
  {
    id: "diligence-orchestration",
    objective: "orchestration",
    level: "hard",
    scenario: "diligence-research",
    prompt:
      "Some reports omit litigation findings, and nothing indicates that the litigation branch failed. Analysts require that a missing branch is visible and that every material claim can be traced to a source.\n\nWhich two changes should you make? (Select two.)",
    options: [
      [
        "contract",
        true,
        "Have each branch return status, findings and sources, and check in code that all reported",
        "An explicit contract plus a deterministic completeness check turns a silent gap into a visible failure that can be retried or disclosed.",
      ],
      [
        "shared",
        false,
        "Tell the orchestrator that branches remember one another's findings between their runs",
        "Subagents run in separate contexts. Nothing is shared unless it is passed explicitly.",
      ],
      [
        "traceable",
        true,
        "Build the synthesis only from sourced claims, recording which branch produced each one",
        "Carrying provenance through synthesis makes material claims traceable and shows where a claim originated.",
      ],
      [
        "prose",
        false,
        "Have each branch return a fluent summary, so that the final report reads consistently",
        "Free prose hides status and provenance, which makes omissions and unsupported claims harder to detect.",
      ],
      [
        "more",
        false,
        "Double the number of branches, so that at least one of them is likely to cover litigation",
        "Redundancy raises cost against an agreed ceiling and still does not make failure observable.",
      ],
    ],
    why: "Orchestrator and worker designs fail at task boundaries and synthesis. Make each boundary a checkable contract that carries status and provenance.",
    refs: ["agents", "subagents"],
    version: 2,
  },
  {
    id: "diligence-value",
    objective: "value",
    level: "easy",
    scenario: "diligence-research",
    prompt:
      "One improvement can be funded this quarter within the cost ceiling per report. Sales would like faster reports and a polished house style, while analysts say most of their rework is checking claims by hand. Analyst rework ranks first.\n\nWhich improvement should you fund?",
    options: [
      [
        "faster",
        false,
        "Run more branches in parallel so that each report is generated in half the time",
        "Speed is not the stated pain, and more parallel work can raise cost.",
      ],
      [
        "style",
        false,
        "Tune the writing so that each report reads like the firm's published research",
        "Style does not reduce the checking effort that dominates rework.",
      ],
      [
        "provenance",
        true,
        "Attach source passages to material claims and flag any claim without one",
        "It targets the measured cost, analyst verification time, and supports the traceability requirement.",
      ],
      [
        "recommend",
        false,
        "Have the system issue the buy or pass call so that analysts only confirm it",
        "The scenario reserves that decision for analysts, and it does not reduce verification work.",
      ],
    ],
    why: "Choose the option that moves the business measure that matters, inside the cost ceiling, without breaching a delegation boundary.",
    refs: ["citations", "agents"],
    version: 2,
  },
  {
    id: "treasury-runtime",
    objective: "surface-runtime",
    level: "hard",
    scenario: "treasury-ops",
    prompt:
      "The platform team wants Anthropic to host the agent loop and session state through Claude Managed Agents, mainly to reduce operational work. The bank has confirmed that model inputs must stay inside its cloud provider boundary, and that condition outranks the saving.\n\nWhat should you conclude?",
    options: [
      [
        "zdr",
        false,
        "Use Managed Agents under zero data retention, since nothing is then kept",
        "Retention governs how long data is kept, not where it is processed, and Managed Agents is not eligible for zero data retention.",
      ],
      [
        "geo",
        false,
        "Use Managed Agents with an inference region, since inputs then stay local",
        "An inference geography setting is not the same as staying within the customer's cloud provider boundary.",
      ],
      [
        "boundary",
        true,
        "Run the agent loop yourself on the model surface offered inside that cloud",
        "Residency is a hard constraint. The team accepts owning the loop, session state and sandboxing, which is the price of satisfying it.",
      ],
      [
        "hybrid",
        false,
        "Use Managed Agents to investigate and the in-cloud model to propose repairs",
        "Investigation reads ledger and message data, so those inputs would still leave the boundary.",
      ],
    ],
    why: "Deployment surface and runtime are coupled. Where a hosted runtime would move inputs outside a required boundary, the constraint decides and operational ownership is the trade-off.",
    refs: ["managedAgents", "agentSdk", "residency"],
    version: 2,
  },
]);
