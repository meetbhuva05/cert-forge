import { defineDomain } from "./define";

export default defineDomain("prompting", [
  {
    id: "retail-model-tier",
    objective: "model-tier",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "Most chats are order-status or address questions that need quick replies. A small share are disputes with several issues, where quality matters most. Cost matters, but not at the expense of dispute quality.\n\nWhich model strategy should you choose?",
    options: [
      [
        "largest",
        false,
        "Send every chat to the most capable tier, and cache the shared instructions",
        "This pays more and waits longer on the majority of traffic that does not need it.",
      ],
      [
        "route",
        true,
        "Route routine intents to a faster tier and disputes to a stronger one, testing both",
        "Routing matches capability to each workload, meeting latency and cost limits without sacrificing hard cases.",
      ],
      [
        "smallest",
        false,
        "Send every chat to the smallest tier, and add instructions whenever disputes go badly",
        "Extra instructions do not reliably close a capability gap on the hardest cases.",
      ],
      [
        "random",
        false,
        "Split all chats evenly between two tiers, so that cost and quality average out",
        "Random assignment ignores which requests need the capability.",
      ],
    ],
    why: "Select a tier against all binding constraints per workload profile, not one tier for the whole product, and prove the choice with evaluation data.",
    refs: ["agents", "developTests"],
    version: 2,
  },
  {
    id: "retail-system-prompt",
    objective: "system-prompt",
    level: "medium",
    scenario: "retail-support",
    prompt:
      'The agent sometimes promises exceptions that the returns policy does not allow. The system prompt includes: "Be as helpful as possible and resolve the customer\'s problem." Legitimate exceptions must still be granted.\n\nWhich revision addresses the cause?',
    options: [
      [
        "never",
        false,
        "Add in capitals that the agent must never make an exception for any customer at all",
        "Emphatic absolutes tend to over-constrain and conflict with legitimate, permitted exceptions.",
      ],
      [
        "script",
        false,
        "Require the agent to answer only with sentences taken from an approved reply script",
        "This removes legitimate variation and fails on questions the script did not anticipate.",
      ],
      [
        "scope",
        true,
        "State the policy and its reason, the exceptions allowed, and what to do beyond them",
        "The failure is underspecification. Boundaries, the reason for them and an escalation path constrain behavior while leaving room for natural replies.",
      ],
      [
        "temp",
        false,
        "Keep the wording as it is and lower the sampling temperature to make replies steadier",
        "Less randomness does not tell the model where the policy boundary is.",
      ],
    ],
    why: "Diagnose what the prompt fails to say. A good revision specifies scope and fallback behavior, with reasons the model can generalize from.",
    refs: ["developTests", "injection"],
    version: 2,
  },
  {
    id: "claims-structured",
    objective: "technique",
    level: "easy",
    scenario: "claims-intake",
    prompt:
      "About 4% of extraction responses are rejected by the claims system for malformed JSON or missing required fields. Adjusters wait while claims are retried, and a wrong value written to the system is worse than a delay.\n\nWhich change addresses the failure most directly?",
    options: [
      [
        "retry",
        false,
        "Retry each rejected response until the claims system accepts the record",
        "Retrying adds cost and latency and does not remove the cause.",
      ],
      [
        "please",
        false,
        "Add a firm instruction to the prompt to return valid JSON and nothing else",
        "An instruction helps but does not guarantee conformance to a schema.",
      ],
      [
        "effort",
        false,
        "Raise the reasoning effort so that the model takes more care over the format",
        "More reasoning spends tokens on a formatting problem that a schema solves.",
      ],
      [
        "schema",
        true,
        "Use structured outputs with a JSON schema, and validate values before writing",
        "Schema-constrained output addresses format and required fields at the source. Value validation remains necessary because a well-formed field can still be wrong.",
      ],
    ],
    why: "Match the technique to the observed failure and avoid unnecessary token cost. Structural failures call for structural constraints.",
    refs: ["structured"],
    version: 2,
  },
  {
    id: "retail-caching",
    objective: "caching",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "Caching is enabled, yet usage data shows almost no cache reads. Each system prompt opens with the current timestamp and the customer's name, followed by about 6,000 tokens of fixed policy and tool guidance.\n\nWhat should you change?",
    options: [
      [
        "ttl",
        false,
        "Switch to the one-hour cache lifetime and keep the current prompt layout",
        "A longer lifetime cannot help when every prefix is unique.",
      ],
      [
        "order",
        true,
        "Put the fixed guidance first and set the cache breakpoint at its end",
        "Caching matches on an identical prefix. Anything that changes early invalidates everything after it, so stable content must come first.",
      ],
      [
        "more",
        false,
        "Add four cache breakpoints spread evenly through the current prompt",
        "Breakpoints after changing content still sit behind a prefix that differs on every request.",
      ],
      [
        "shorten",
        false,
        "Shorten the policy text so that each uncached request costs a little less",
        "This loses required information and leaves caching ineffective.",
      ],
    ],
    why: "The prefix is evaluated in the order tools, system, messages. Put what never changes first and what changes per request last, then confirm with cache read usage.",
    refs: ["caching"],
    version: 2,
  },
  {
    id: "diligence-lifecycle",
    objective: "context-lifecycle",
    level: "hard",
    scenario: "diligence-research",
    prompt:
      "A long-running research branch builds up hundreds of thousands of tokens of page content. Late in the run it repeats searches and loses earlier findings. Findings and their sources must survive the whole run.\n\nWhich two measures should you apply? (Select two.)",
    options: [
      [
        "window",
        false,
        "Keep every page in context and move to the model with the largest window",
        "A larger window postpones the problem while cost and latency keep rising with each turn.",
      ],
      [
        "clear",
        true,
        "Clear old tool results once the relevant facts have been extracted from them",
        "Stale raw results are the bulk of the growth. Removing them frees room while the extracted facts remain.",
      ],
      [
        "restart",
        false,
        "Restart the branch with an empty context after every few searches it performs",
        "Restarting without carried state repeats work and discards findings.",
      ],
      [
        "memory",
        true,
        "Have the agent write findings and sources to a memory store that it reads back",
        "Durable notes survive clearing or summarization, so findings and provenance are not lost.",
      ],
      [
        "cache",
        false,
        "Cache the growing history so that it stops counting against the context window",
        "Caching reduces price and latency for repeated prefixes. Cached tokens still occupy the context window.",
      ],
    ],
    why: "Long sessions need a lifecycle plan: remove what is no longer needed and persist what is. Compaction is another option when conversation history itself dominates.",
    refs: ["contextEditing", "memory", "compaction"],
    version: 2,
  },
]);
