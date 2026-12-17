import { defineDomain } from "./define";

export default defineDomain("stakeholders", [
  {
    id: "claims-commitment",
    objective: "commitments",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      'A draft statement of work promises "100% accurate field extraction with no human checking". How should the architect respond?',
    options: [
      [
        "accept",
        false,
        "Accept it and plan to improve the prompt until errors stop.",
        "No amount of prompting makes this a supportable guarantee.",
      ],
      [
        "measurable",
        true,
        "Replace it with a measured accuracy target per field on an agreed test set, plus defined validation and human review for cases that fail checks.",
        "Model outputs cannot be guaranteed perfect. A measurable target with a safety net is something the architecture can meet and the client can verify.",
      ],
      [
        "disclaim",
        false,
        "Keep the wording and add a general disclaimer in an appendix.",
        "A buried disclaimer leaves a contradictory commitment and an unmanaged expectation.",
      ],
      [
        "refuse",
        false,
        "Decline the project because models can make mistakes.",
        "The business goal is achievable with the right requirement and controls.",
      ],
    ],
    why: "Turn unsupportable promises into testable ones and design for the errors that remain.",
    refs: ["developTests"],
  },
  {
    id: "treasury-adr",
    objective: "adr",
    level: "easy",
    scenario: "treasury-ops",
    prompt:
      'An architecture decision record says: "We will run the agent loop ourselves in our cloud. This is fully secure and the model will always choose the correct repair." The audience is a risk committee. Which revision is best?',
    options: [
      [
        "remove",
        false,
        "Remove all discussion of risk so the committee approves quickly.",
        "Hiding residual risk defeats the purpose of the record and of the committee.",
      ],
      [
        "detail",
        false,
        "Add the full API request schema and deployment scripts.",
        "Implementation detail does not address what a risk committee needs to decide.",
      ],
      [
        "stronger",
        false,
        "Cite the model's benchmark results to support the guarantee.",
        "Benchmarks do not show that every repair in this context will be correct.",
      ],
      [
        "tradeoff",
        true,
        "Record the alternatives, why residency decided, the operational burden accepted, the residual risk of a wrong proposal, and the second-analyst approval that mitigates it.",
        "A useful record makes the trade-off and remaining risk explicit and does not claim certainty about model behavior.",
      ],
    ],
    why: "Decision records should state context, options, decision, consequences and residual risk in terms the audience can act on.",
    refs: ["managedAgents", "agentSdk"],
  },
]);
