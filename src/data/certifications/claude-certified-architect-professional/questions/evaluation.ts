import { defineDomain } from "./define";

export default defineDomain("evaluation", [
  {
    id: "care-coverage",
    objective: "coverage",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "An answer quoted a superseded dosing rule. The release suite measures answer relevance, tone and latency, and all passed. Which missing metric would have caught this before release?",
    options: [
      [
        "length",
        false,
        "A limit on answer length.",
        "Length says nothing about whether the content is current.",
      ],
      [
        "grounded",
        true,
        "Groundedness against the currently effective source: does each claim match a cited passage from a non-superseded document?",
        "The failure was a fluent, relevant answer built on the wrong source. Only a check on support and currency detects that.",
      ],
      ["cost", false, "Cost per query.", "Useful for operations but unrelated to this failure."],
      [
        "similarity",
        false,
        "Similarity between the answer and the question.",
        "An outdated rule can be highly similar to the question.",
      ],
    ],
    why: "After an escape, identify the unmeasured dimension. Include retrieval correctness and currency, not only how good the answer sounds.",
    refs: ["evals", "citations"],
  },
  {
    id: "logistics-derive",
    objective: "derive-evals",
    level: "medium",
    scenario: "logistics-migration",
    prompt:
      "The team must decide whether to release on the replacement model. Which evaluation design supports that decision?",
    options: [
      [
        "launch",
        false,
        "Rerun the launch evaluation set and release if the score is unchanged.",
        "The set no longer covers the deployed distribution, so an unchanged score can hide failures on new types.",
      ],
      [
        "vibes",
        false,
        "Have two engineers try a handful of emails and release if the drafts look good.",
        "A few hand-picked cases give no measurable criterion and little coverage.",
      ],
      [
        "refresh",
        true,
        "Refresh the test set from recent production traffic including the new exception types, set a misrouting threshold as the release gate, and grade routing with exact checks.",
        "The success criterion comes from the business outcome, the cases match what is now deployed, and routing labels can be graded deterministically.",
      ],
      [
        "judge",
        false,
        "Use the current LLM judge's average score as the only gate.",
        "The judge already disagrees with coordinators, and draft quality is not the same as routing accuracy.",
      ],
    ],
    why: "Derive the metric from the decision it must support, and make sure the cases look like current traffic.",
    refs: ["developTests", "evals"],
  },
  {
    id: "logistics-judge",
    objective: "judge",
    level: "hard",
    scenario: "logistics-migration",
    prompt:
      "Comparing the judge with coordinator ratings shows the judge consistently prefers longer drafts, even when they include irrelevant detail. Which correction targets the bias?",
    options: [
      [
        "swap",
        false,
        "Randomize the order in which the two drafts are shown to the judge.",
        "Order swapping addresses position bias, not a preference for length.",
      ],
      [
        "bigger",
        false,
        "Switch the judge to a more capable model and keep the rubric.",
        "A stronger model given a vague rubric can keep the same preference.",
      ],
      [
        "average",
        false,
        "Run the same judge several times and average the scores.",
        "Averaging reduces noise but preserves a systematic bias.",
      ],
      [
        "rubric",
        true,
        "Rewrite the rubric around specific checkable criteria that penalize irrelevant content, then recalibrate against coordinator-labelled examples.",
        "This is verbosity bias. Explicit criteria and calibration against human judgments correct it and let you verify the correction.",
      ],
    ],
    why: "Identify which bias is at work before fixing it. Judges need clear rubrics and periodic calibration against people.",
    refs: ["evals", "developTests"],
  },
  {
    id: "saas-experiment",
    objective: "experiment",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      "Two prompt variants score 81% and 84% on a single run of 50 cases. The team wants to ship the second. What should the architect recommend?",
    options: [
      [
        "ship",
        false,
        "Ship the second variant because its score is higher.",
        "With 50 single trials, a gap of this size can easily be noise.",
      ],
      [
        "trials",
        true,
        "Run both variants on the same, larger case set with several trials per case, and compare the difference against run-to-run variation.",
        "Outputs vary between runs. Paired cases and repeated trials show whether a three-point gap is real, and the budget allows it.",
      ],
      [
        "different",
        false,
        "Test the second variant on a new set of 50 cases.",
        "Different cases confound the effect of the prompt with the difficulty of the set.",
      ],
      [
        "cherry",
        false,
        "Repeat both until the second variant wins three times in a row.",
        "Stopping when the preferred result appears biases the comparison.",
      ],
    ],
    why: "Hold the cases constant, repeat trials, and decide with variance in view.",
    refs: ["evals"],
  },
  {
    id: "care-trace",
    objective: "root-cause",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "A clinician received a wrong answer about protocol PH-204. Based on this trace, what is the most likely root cause?",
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
        "Hallucination: the model invented a dose with no source.",
        "The trace shows the answer came from a real retrieved document that was cited. It was the wrong one.",
      ],
      [
        "model",
        false,
        "Model mismatch: a more capable model would have known PH-204.",
        "No model can read a private document that was not supplied.",
      ],
      [
        "retrieval",
        true,
        "Retrieval failure: semantic-only search missed the exact identifier, so add keyword matching for codes and let the model decline when the requested document is absent.",
        "The correct document never reached the model. Lexical search handles exact codes, and an explicit not-found path protects against confident substitution.",
      ],
      [
        "tool",
        false,
        "Tool error: the retriever crashed and returned nothing.",
        "The retriever returned results. They were not the right ones.",
      ],
    ],
    why: "Walk the trace in order. If the needed evidence was never retrieved, fix retrieval before touching the prompt or model.",
    refs: ["retrieval"],
  },
  {
    id: "logistics-migration-plan",
    objective: "migration",
    level: "easy",
    scenario: "logistics-migration",
    prompt:
      "Regression runs on the replacement model show misrouting up slightly on customs exceptions, and there are five weeks before retirement. What is the best response?",
    options: [
      [
        "pin",
        false,
        "Keep using the current model ID past the retirement date.",
        "Requests to a retired model fail, so this is not an option.",
      ],
      [
        "retune",
        true,
        "Adjust the prompt for the failing category, re-run the evaluations, and roll out gradually with the old model as a short-term fallback until retirement.",
        "This manages the behavior change inside the deadline, using evidence and a reversible rollout.",
      ],
      [
        "switch",
        false,
        "Switch all traffic now and fix any problems coordinators report.",
        "This accepts a known regression and relies on people to find it.",
      ],
      [
        "delay",
        false,
        "Wait for a later model and test that one instead.",
        "The retirement date does not move, so waiting removes the time needed to adapt.",
      ],
    ],
    why: "Anthropic gives at least 60 days' notice before retiring a publicly released model. Use that window to re-baseline, fix regressions and stage the change.",
    refs: ["deprecations", "evals"],
  },
]);
