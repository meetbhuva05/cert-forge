import { defineDomain } from "./define";

export default defineDomain("design", [
  {
    id: "claims-delegation",
    objective: "delegation",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "Which division of work between Claude, rules and adjusters is most defensible for the first release?",
    options: [
      [
        "tiered",
        true,
        "Claude extracts fields and drafts a recommendation with the policy clauses it relied on; approved deterministic rules release low-value, fully matched claims; adjusters decide everything else.",
        "Delegation follows stakes and reversibility. Extraction is checkable, while release of money stays with a named person or an approved rule, which meets the attribution requirement.",
      ],
      [
        "all-human",
        false,
        "Claude only transcribes documents; adjusters perform policy matching, recommendation and payment for every claim.",
        "This is safe but ignores the goal of cutting adjuster effort. Policy matching with cited clauses is reasonable to delegate because a person can verify it.",
      ],
      [
        "claude-pays",
        false,
        "Claude decides and releases payments, and adjusters audit a random sample each week.",
        "Sampling after release cannot undo an irreversible payment, and a model decision is neither a named person nor an approved rule.",
      ],
      [
        "confidence",
        false,
        "Claude releases any payment where it reports high confidence and escalates the rest.",
        "Self-reported confidence is not a dependable control for an irreversible action, and it leaves no accountable approver.",
      ],
    ],
    why: "Assign each step by what happens if it is wrong. Reversible, verifiable work can be delegated; irreversible, accountable decisions need a person or an explicitly approved rule.",
    refs: ["agents"],
  },
  {
    id: "claims-first-failure",
    objective: "e2e-evaluation",
    level: "hard",
    scenario: "claims-intake",
    prompt:
      "A proposal processes each claim with a synchronous API call from the web request that receives the upload, writes the result straight to the claims system, and logs only failures. Under the morning peak, which weakness is likely to surface first?",
    options: [
      [
        "coupling",
        true,
        "Intake is coupled to model latency and rate limits, so a burst produces throttled or timed-out uploads with no durable place for work to wait.",
        "Without a queue between intake and processing, throttling and slow responses become lost or failed submissions. This fails under load before anything else does.",
      ],
      [
        "context",
        false,
        "The context window fills up as the number of claims in a day grows.",
        "Each claim is an independent request, so daily volume does not accumulate in context.",
      ],
      [
        "drift",
        false,
        "The model's behavior drifts during the day as it processes more documents.",
        "Requests are stateless. Processing volume does not change model behavior.",
      ],
      [
        "storage",
        false,
        "The claims system runs out of storage for extracted fields.",
        "Nine thousand structured records a day is a small load and is not the constraint this design creates.",
      ],
    ],
    why: "Look for the component that has no way to absorb load. Decouple intake with a queue, process with bounded concurrency, honor retry guidance on throttling, and log successes as well as failures so gaps are visible.",
    refs: ["errors"],
  },
  {
    id: "claims-pattern",
    objective: "pattern-selection",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "Every claim goes through the same steps: classify the document, extract fields, validate against the policy, draft a recommendation. Which architecture fits best?",
    options: [
      [
        "agent",
        false,
        "A single autonomous agent that is given all tools and decides the order of work for each claim.",
        "Model-directed control flow adds variance, cost and audit difficulty when the steps never change.",
      ],
      [
        "workflow",
        true,
        "A code-orchestrated workflow with a fixed sequence of model calls and programmatic checks between stages.",
        "The path is known in advance. A workflow with gates is predictable, testable per stage and easy to govern.",
      ],
      [
        "multi",
        false,
        "A team of peer agents that negotiate the recommendation between themselves.",
        "Peer negotiation adds token cost and failure modes without a requirement that calls for it.",
      ],
      [
        "one-prompt",
        false,
        "One large prompt that performs all four steps and returns only the recommendation.",
        "Collapsing stages removes the checkpoints where malformed extraction could be caught and makes errors hard to localize.",
      ],
    ],
    why: "Use workflows where the steps are predictable and agents where the number and order of steps cannot be known ahead. Start with the simplest pattern that meets the requirements.",
    refs: ["agents"],
  },
  {
    id: "diligence-orchestration",
    objective: "orchestration",
    level: "hard",
    scenario: "diligence-research",
    prompt:
      "Some reports omit litigation findings with no indication that the litigation subagent failed. Which two changes to the decomposition address the stated requirements? (Select two.)",
    options: [
      [
        "contract",
        true,
        "Require each subagent to return a structured result with status, findings and source references, and have code verify that every planned branch reported.",
        "An explicit contract plus a deterministic completeness check turns a silent gap into a visible failure that can be retried or disclosed.",
      ],
      [
        "shared",
        false,
        "Tell the orchestrator that subagents will remember each other's findings, so results need not be passed back.",
        "Subagents run in separate contexts. Nothing is shared unless it is passed explicitly.",
      ],
      [
        "traceable",
        true,
        "Have synthesis work only from claims that carry a source reference, and record which branch produced each one.",
        "Carrying provenance through synthesis makes material claims traceable and shows where a claim originated.",
      ],
      [
        "prose",
        false,
        "Ask each subagent for a fluent narrative summary so the final report reads consistently.",
        "Free prose hides status and provenance, which makes omissions and unsupported claims harder to detect.",
      ],
      [
        "more",
        false,
        "Double the number of subagents so that at least one is likely to cover litigation.",
        "Redundancy raises cost against an agreed ceiling and still does not make failure observable.",
      ],
    ],
    why: "Orchestrator and worker designs fail at task boundaries and synthesis. Make each boundary a checkable contract that carries status and provenance.",
    refs: ["agents", "subagents"],
  },
  {
    id: "diligence-value",
    objective: "value",
    level: "easy",
    scenario: "diligence-research",
    prompt:
      "The team can fund one improvement this quarter within the per-report cost ceiling. Analysts say most of their rework is checking claims by hand. Which should come first?",
    options: [
      [
        "faster",
        false,
        "Halve report generation time by running more subagents in parallel.",
        "Speed is not the stated pain, and more parallel work can raise cost.",
      ],
      [
        "style",
        false,
        "Improve the writing style so reports resemble the firm's published research.",
        "Style does not reduce the checking effort that dominates rework.",
      ],
      [
        "provenance",
        true,
        "Attach source passages to each material claim and flag claims that have none.",
        "It targets the measured cost, analyst verification time, and supports the traceability requirement.",
      ],
      [
        "recommend",
        false,
        "Have the system produce the buy or pass recommendation.",
        "The scenario reserves that decision for analysts, and it does not reduce verification work.",
      ],
    ],
    why: "Choose the option that moves the business measure that matters, inside the cost ceiling, without breaching a delegation boundary.",
    refs: ["citations", "agents"],
  },
  {
    id: "treasury-runtime",
    objective: "surface-runtime",
    level: "hard",
    scenario: "treasury-ops",
    prompt:
      "The platform team proposes Claude Managed Agents so that Anthropic hosts the agent loop and session state. The residency constraint is confirmed as binding. What should the architect conclude?",
    options: [
      [
        "zdr",
        false,
        "Use Managed Agents with zero data retention, which satisfies residency.",
        "Retention governs how long data is kept, not where it is processed, and Managed Agents is not eligible for zero data retention.",
      ],
      [
        "geo",
        false,
        "Use Managed Agents and set an inference region, which keeps inputs inside the bank's cloud provider.",
        "An inference geography setting is not the same as staying within the customer's cloud provider boundary.",
      ],
      [
        "boundary",
        true,
        "A runtime hosted by Anthropic conflicts with keeping model inputs inside the bank's cloud boundary; use the model surface offered inside that cloud and run the agent loop yourself.",
        "Residency is a hard constraint. The team accepts owning the loop, session state and sandboxing, which is the price of satisfying it.",
      ],
      [
        "hybrid",
        false,
        "Use Managed Agents for investigation and call the in-cloud model only for the final repair proposal.",
        "Investigation reads ledger and message data, so those inputs would still leave the boundary.",
      ],
    ],
    why: "Deployment surface and runtime are coupled. Where a hosted runtime would move inputs outside a required boundary, the constraint decides and operational ownership is the trade-off.",
    refs: ["managedAgents", "agentSdk", "residency"],
  },
]);
