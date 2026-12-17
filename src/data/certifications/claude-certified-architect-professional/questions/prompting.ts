import { defineDomain } from "./define";

export default defineDomain("prompting", [
  {
    id: "retail-model-tier",
    objective: "model-tier",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "Order-status and address questions make up most chats and need fast replies. A small share are multi-issue disputes where quality matters most. Which model strategy satisfies the constraints?",
    options: [
      [
        "largest",
        false,
        "Use the most capable tier for every chat so quality is never a concern.",
        "This pays more and waits longer on the majority of traffic that does not need it.",
      ],
      [
        "route",
        true,
        "Route routine intents to a faster, lower-cost tier and escalate disputes to a more capable tier, validating both routes with evaluations.",
        "Routing matches capability to each workload, meeting latency and cost limits without sacrificing hard cases.",
      ],
      [
        "smallest",
        false,
        "Use the smallest tier for every chat and add more instructions when disputes go badly.",
        "Extra instructions do not reliably close a capability gap on the hardest cases.",
      ],
      [
        "random",
        false,
        "Split traffic evenly between two tiers to average cost and quality.",
        "Random assignment ignores which requests need the capability.",
      ],
    ],
    why: "Select a tier against all binding constraints per workload profile, not one tier for the whole product, and prove the choice with evaluation data.",
    refs: ["agents", "developTests"],
  },
  {
    id: "retail-system-prompt",
    objective: "system-prompt",
    level: "medium",
    scenario: "retail-support",
    prompt:
      'The agent sometimes promises exceptions to the returns policy. The system prompt says: "Be as helpful as possible and resolve the customer\'s problem." Which revision best addresses the cause?',
    options: [
      [
        "never",
        false,
        "Add in capital letters that the agent must never make exceptions under any circumstances.",
        "Emphatic absolutes tend to over-constrain and conflict with legitimate, permitted exceptions.",
      ],
      [
        "script",
        false,
        "Require the agent to reply only with sentences from an approved script.",
        "This removes legitimate variation and fails on questions the script did not anticipate.",
      ],
      [
        "scope",
        true,
        "State the policy and why it matters, define which exceptions the agent may grant, and say what to do when a request falls outside them.",
        "The failure is underspecification. Boundaries, the reason for them and an escalation path constrain behavior while leaving room for natural replies.",
      ],
      [
        "temp",
        false,
        "Keep the prompt and lower the sampling temperature.",
        "Less randomness does not tell the model where the policy boundary is.",
      ],
    ],
    why: "Diagnose what the prompt fails to say. A good revision specifies scope and fallback behavior, with reasons the model can generalize from.",
    refs: ["developTests", "injection"],
  },
  {
    id: "claims-structured",
    objective: "technique",
    level: "easy",
    scenario: "claims-intake",
    prompt:
      "About 4% of extraction responses are rejected by the claims system because of malformed JSON or missing required fields. Which technique addresses the failure most directly?",
    options: [
      [
        "retry",
        false,
        "Retry each rejected response until the claims system accepts it.",
        "Retrying adds cost and latency and does not remove the cause.",
      ],
      [
        "please",
        false,
        'Add "Return valid JSON only" to the prompt.',
        "An instruction helps but does not guarantee conformance to a schema.",
      ],
      [
        "effort",
        false,
        "Raise the reasoning effort to the maximum.",
        "More reasoning spends tokens on a formatting problem that a schema solves.",
      ],
      [
        "schema",
        true,
        "Use structured outputs with a JSON schema for the record, and still validate values before writing.",
        "Schema-constrained output addresses format and required fields at the source. Value validation remains necessary because a well-formed field can still be wrong.",
      ],
    ],
    why: "Match the technique to the observed failure and avoid unnecessary token cost. Structural failures call for structural constraints.",
    refs: ["structured"],
  },
  {
    id: "retail-caching",
    objective: "caching",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "Caching is enabled, yet usage data shows almost no cache reads. Each request's system prompt begins with the current timestamp and the customer's name, followed by the 6,000 tokens of fixed policy and tool guidance. What is the fix?",
    options: [
      [
        "ttl",
        false,
        "Switch to the one-hour cache lifetime.",
        "A longer lifetime cannot help when every prefix is unique.",
      ],
      [
        "order",
        true,
        "Move the fixed guidance ahead of the per-request values and place the cache breakpoint at the end of the stable content.",
        "Caching matches on an identical prefix. Anything that changes early invalidates everything after it, so stable content must come first.",
      ],
      [
        "more",
        false,
        "Add four cache breakpoints throughout the current prompt.",
        "Breakpoints after changing content still sit behind a prefix that differs on every request.",
      ],
      [
        "shorten",
        false,
        "Cut the policy text so the request costs less.",
        "This loses required information and leaves caching ineffective.",
      ],
    ],
    why: "The prefix is evaluated in the order tools, system, messages. Put what never changes first and what changes per request last, then confirm with cache read usage.",
    refs: ["caching"],
  },
  {
    id: "diligence-lifecycle",
    objective: "context-lifecycle",
    level: "hard",
    scenario: "diligence-research",
    prompt:
      "A long-running research subagent accumulates hundreds of thousands of tokens of page content, and late in the run it repeats searches and loses earlier findings. Which two measures fit this workload? (Select two.)",
    options: [
      [
        "window",
        false,
        "Keep every page in context and choose the model with the largest window.",
        "A larger window postpones the problem while cost and latency keep rising with each turn.",
      ],
      [
        "clear",
        true,
        "Clear old tool results from the context once their relevant facts have been extracted.",
        "Stale raw results are the bulk of the growth. Removing them frees room while the extracted facts remain.",
      ],
      [
        "restart",
        false,
        "Restart the subagent from an empty context every few searches.",
        "Restarting without carried state repeats work and discards findings.",
      ],
      [
        "memory",
        true,
        "Have the agent record findings and sources in a persistent memory store that it can read back.",
        "Durable notes survive clearing or summarization, so findings and provenance are not lost.",
      ],
      [
        "cache",
        false,
        "Cache the whole growing history so that it no longer counts against the context window.",
        "Caching reduces price and latency for repeated prefixes. Cached tokens still occupy the context window.",
      ],
    ],
    why: "Long sessions need a lifecycle plan: remove what is no longer needed and persist what is. Compaction is another option when conversation history itself dominates.",
    refs: ["contextEditing", "memory", "compaction"],
  },
]);
