import { defineDomain } from "./define";

export default defineDomain("stakeholders", [
  {
    id: "claims-commitment",
    objective: "commitments",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      'A draft statement of work promises "100% accurate field extraction with no human checking". The sponsor wants the date kept, and you must be able to stand behind what is signed.\n\nHow should you respond?',
    options: [
      [
        "accept",
        false,
        "Accept the clause and plan to keep tuning the prompt until errors stop appearing",
        "No amount of prompting makes this a supportable guarantee.",
      ],
      [
        "measurable",
        true,
        "Commit to measured per-field targets, with validation and review of failures",
        "Model outputs cannot be guaranteed perfect. A measurable target with a safety net is something the architecture can meet and the client can verify.",
      ],
      [
        "disclaim",
        false,
        "Keep the clause as written and add a general disclaimer in an appendix to it",
        "A buried disclaimer leaves a contradictory commitment and an unmanaged expectation.",
      ],
      [
        "refuse",
        false,
        "Decline the whole engagement, since a model can always make some mistakes",
        "The business goal is achievable with the right requirement and controls.",
      ],
    ],
    why: "Turn unsupportable promises into testable ones and design for the errors that remain.",
    refs: ["developTests"],
    version: 2,
  },
  {
    id: "treasury-adr",
    objective: "adr",
    level: "easy",
    scenario: "treasury-ops",
    prompt:
      'A decision record reads: "We will run the agent loop ourselves in our cloud. This is fully secure and the model will always choose the correct repair." A risk committee will rely on it.\n\nWhich revision is best?',
    options: [
      [
        "remove",
        false,
        "Cut the discussion of risk so that the committee can approve the design quickly",
        "Hiding residual risk defeats the purpose of the record and of the committee.",
      ],
      [
        "detail",
        false,
        "Add the full API request schema and the deployment scripts as supporting detail",
        "Implementation detail does not address what a risk committee needs to decide.",
      ],
      [
        "stronger",
        false,
        "Add benchmark results for the model so that the two guarantees are supported",
        "Benchmarks do not show that every repair in this context will be correct.",
      ],
      [
        "tradeoff",
        true,
        "State alternatives, why residency decided, accepted burden and residual risk",
        "A useful record makes the trade-off and remaining risk explicit and does not claim certainty about model behavior.",
      ],
    ],
    why: "Decision records should state context, options, decision, consequences and residual risk in terms the audience can act on.",
    refs: ["managedAgents", "agentSdk"],
    version: 2,
  },
]);
