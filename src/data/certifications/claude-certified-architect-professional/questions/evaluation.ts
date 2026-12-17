import { defineDomain } from "./define";

export default defineDomain("evaluation", [
  {
    id: "care-coverage",
    objective: "coverage",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "An answer quoted a superseded dosing rule. The release suite scores relevance, tone and latency, and every one of those passed.\n\nWhich metric would have caught this before release?",
    options: [
      [
        "length",
        false,
        "Answer length, checked against a limit set for clinical replies",
        "Length says nothing about whether the content is current.",
      ],
      [
        "grounded",
        true,
        "Support for each claim in a cited passage that is still in force",
        "The failure was a fluent, relevant answer built on the wrong source. Only a check on support and currency detects that.",
      ],
      [
        "cost",
        false,
        "Cost per query, checked against the budget set for the service",
        "Useful for operations but unrelated to this failure.",
      ],
      [
        "similarity",
        false,
        "Similarity between the wording of the answer and of the question",
        "An outdated rule can be highly similar to the question.",
      ],
    ],
    why: "After an escape, identify the unmeasured dimension. Include retrieval correctness and currency, not only how good the answer sounds.",
    refs: ["evals", "citations"],
    version: 2,
  },
  {
    id: "logistics-derive",
    objective: "derive-evals",
    level: "medium",
    scenario: "logistics-migration",
    prompt:
      "The team must decide whether to release on the replacement model. Since launch, new exception types have appeared in production, and a misrouted exception is the costliest error.\n\nWhich evaluation design supports the decision?",
    options: [
      [
        "launch",
        false,
        "Rerun the launch test set and release if the overall score has not changed",
        "The set no longer covers the deployed distribution, so an unchanged score can hide failures on new types.",
      ],
      [
        "vibes",
        false,
        "Have two engineers try a few emails and release if the drafts read well",
        "A few hand-picked cases give no measurable criterion and little coverage.",
      ],
      [
        "refresh",
        true,
        "Add recent traffic to the test set and gate on misrouting with exact checks",
        "The success criterion comes from the business outcome, the cases match what is now deployed, and routing labels can be graded deterministically.",
      ],
      [
        "judge",
        false,
        "Score drafts with the current LLM judge and release on its average rating",
        "The judge already disagrees with coordinators, and draft quality is not the same as routing accuracy.",
      ],
    ],
    why: "Derive the metric from the decision it must support, and make sure the cases look like current traffic.",
    refs: ["developTests", "evals"],
    version: 2,
  },
  {
    id: "logistics-judge",
    objective: "judge",
    level: "hard",
    scenario: "logistics-migration",
    prompt:
      "Against coordinator ratings, the LLM judge consistently prefers longer drafts, including drafts padded with irrelevant detail. The team wants the grader corrected rather than replaced by manual review.\n\nWhich correction targets the bias?",
    options: [
      [
        "swap",
        false,
        "Randomize which of the two drafts the judge is shown first, then recalibrate",
        "Order swapping addresses position bias, not a preference for length.",
      ],
      [
        "bigger",
        false,
        "Move the judge to a more capable model and keep the present rubric unchanged",
        "A stronger model given a vague rubric can keep the same preference.",
      ],
      [
        "average",
        false,
        "Run the same judge several times on each draft and average the scores given",
        "Averaging reduces noise but preserves a systematic bias.",
      ],
      [
        "rubric",
        true,
        "Score specific criteria that penalize padding, then recalibrate to humans",
        "This is verbosity bias. Explicit criteria and calibration against human judgments correct it and let you verify the correction.",
      ],
    ],
    why: "Identify which bias is at work before fixing it. Judges need clear rubrics and periodic calibration against people.",
    refs: ["evals", "developTests"],
    version: 2,
  },
  {
    id: "saas-experiment",
    objective: "experiment",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      "Two prompt variants score 81% and 84% in a single run over 50 cases. The team wants to ship the second today, and a wrong choice would affect every customer.\n\nWhat should you recommend?",
    options: [
      [
        "ship",
        false,
        "Ship the second variant now, since it scored higher on the same set of cases",
        "With 50 single trials, a gap of this size can easily be noise.",
      ],
      [
        "trials",
        true,
        "Run both on a larger shared set with repeated trials, and compare to variance",
        "Outputs vary between runs. Paired cases and repeated trials show whether a three-point gap is real, and the budget allows it.",
      ],
      [
        "different",
        false,
        "Test the second variant alone on a fresh set of 50 cases before shipping it",
        "Different cases confound the effect of the prompt with the difficulty of the set.",
      ],
      [
        "cherry",
        false,
        "Repeat both runs until the second variant has come out ahead three times running",
        "Stopping when the preferred result appears biases the comparison.",
      ],
    ],
    why: "Hold the cases constant, repeat trials, and decide with variance in view.",
    refs: ["evals"],
    version: 2,
  },
  {
    id: "care-trace",
    objective: "root-cause",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "A clinician received a wrong answer about protocol PH-204.\n\nBased on this trace, what is the most likely root cause?",
    exhibit: {
      title: "Request trace",
      kind: "log",
      content:
        'query: "max daily dose under PH-204"\nretriever: semantic_only  top_k=3\n  1. PH-240 Anticoagulant dosing        score 0.82\n  2. PH-024 Dosing overview             score 0.80\n  3. NUR-11 Medication administration   score 0.77\n  (PH-204 not returned)\nmodel: answered from PH-240, cited PH-240',
    },
    options: [
      [
        "hallucination",
        false,
        "The model invented a dose that appears in none of the retrieved sources",
        "The trace shows the answer came from a real retrieved document that was cited. It was the wrong one.",
      ],
      [
        "model",
        false,
        "The model was too small to know the content of PH-204 from its training",
        "No model can read a private document that was not supplied.",
      ],
      [
        "retrieval",
        true,
        "Semantic search alone missed the exact code, so the document never arrived",
        "The correct document never reached the model. Lexical search handles exact codes, and an explicit not-found path protects against confident substitution.",
      ],
      [
        "tool",
        false,
        "The retriever crashed during the call and returned no documents at all",
        "The retriever returned results. They were not the right ones.",
      ],
    ],
    why: "Walk the trace in order. If the needed evidence was never retrieved, fix retrieval before touching the prompt or model.",
    refs: ["retrieval"],
    version: 2,
  },
  {
    id: "logistics-migration-plan",
    objective: "migration",
    level: "easy",
    scenario: "logistics-migration",
    prompt:
      "Regression runs on the replacement model show slightly more misrouting of customs exceptions. The current model retires in five weeks, and coordinators cannot absorb a jump in errors.\n\nWhat should you do?",
    options: [
      [
        "pin",
        false,
        "Keep sending traffic to the current model ID after its retirement date passes",
        "Requests to a retired model fail, so this is not an option.",
      ],
      [
        "retune",
        true,
        "Retune for that category, re-evaluate, and roll out gradually with a fallback",
        "This manages the behavior change inside the deadline, using evidence and a reversible rollout.",
      ],
      [
        "switch",
        false,
        "Move all traffic to the new model now and fix whatever coordinators report",
        "This accepts a known regression and relies on people to find it.",
      ],
      [
        "delay",
        false,
        "Skip this replacement and wait to evaluate the model that is released after it",
        "The retirement date does not move, so waiting removes the time needed to adapt.",
      ],
    ],
    why: "Anthropic gives at least 60 days' notice before retiring a publicly released model. Use that window to re-baseline, fix regressions and stage the change.",
    refs: ["deprecations", "evals"],
    version: 2,
  },
]);
