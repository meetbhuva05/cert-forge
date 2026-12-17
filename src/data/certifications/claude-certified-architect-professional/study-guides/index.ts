import type { z } from "zod";
import type { studyGuideSchema } from "@/lib/validation/schemas";
import { refs } from "../../shared/refs";

type Draft = z.input<typeof studyGuideSchema>;

const guides: Draft[] = [
  {
    slug: "context-engineering",
    certificationId: "ccar-p",
    title: "Context engineering and prompt caching for Claude architects",
    description:
      "How to budget tokens, order a prompt for caching, and keep long-running agents coherent, with trade-offs for the CCAR-P prompting domain.",
    status: "published",
    lastReviewed: "2026-12-17",
    domainIds: ["prompting"],
    intro: [
      "Context engineering is deciding what the model sees on each call: instructions, tool definitions, retrieved material, history and tool results. Every token there costs money and latency, and competes for the model's attention.",
      "For an architect the useful question is not how to write a clever sentence but which content belongs in the request, in what order, and for how long.",
    ],
    objectives: [
      "Break a request into stable and variable parts and order them for caching.",
      "Read cache usage data to confirm that caching works.",
      "Choose between clearing tool results, compaction and persistent memory for long sessions.",
    ],
    sections: [
      {
        id: "prefix",
        heading: "Caching depends on an identical prefix",
        paragraphs: [
          "Prompt caching reuses the processing of a request prefix. The prefix is evaluated in the order tools, system, then messages, so a change to tool definitions invalidates everything that follows. You can mark up to four explicit breakpoints.",
          "The default cache lifetime is five minutes, with a one-hour option that costs more to write. Choose it when gaps between related requests are longer than five minutes.",
        ],
        code: {
          caption: "Order that caches well versus order that does not",
          content:
            "Good:  [tools] [fixed policy + examples]*  [customer record] [question]\nBad:   [tools] [timestamp] [customer name] [fixed policy + examples]*\n\n* cache breakpoint",
        },
      },
      {
        id: "verify",
        heading: "Verify with usage data",
        paragraphs: [
          "Do not assume caching works because it is enabled. The response usage reports cache_creation_input_tokens and cache_read_input_tokens. A healthy repeated workload shows a small write followed by many reads. Writes on every call mean the prefix is changing.",
        ],
        bullets: [
          "Look for timestamps, request ids or user names near the top of the system prompt.",
          "Check that tool definitions are serialized in a stable order.",
          "Confirm the cached section meets the model's minimum cacheable length.",
        ],
      },
      {
        id: "lifecycle",
        heading: "Managing long sessions",
        paragraphs: [
          "Agents that run for many turns need a plan for content that stops being useful. Caching lowers the price of repeated tokens but does not remove them from the context window.",
        ],
        table: {
          caption: "Context lifecycle options",
          columns: ["Technique", "Removes or keeps", "Fits when"],
          rows: [
            [
              "Context editing",
              "Clears old tool results or thinking blocks",
              "Raw tool output dominates growth",
            ],
            ["Compaction", "Summarizes earlier conversation", "Long conversational history must stay usable"],
            [
              "Memory tool",
              "Persists notes outside the context",
              "Facts must survive clearing or later sessions",
            ],
            [
              "Subagents",
              "Isolates exploration in a separate context",
              "Research produces much more text than the caller needs",
            ],
          ],
        },
      },
      {
        id: "tradeoffs",
        heading: "Architecture trade-offs",
        paragraphs: [
          "Loading everything up front is simple and avoids extra round trips, but cost grows with the corpus and tool count. Discovering material on demand keeps requests small and adds a step that can fail or add latency. Decide from measured task accuracy and latency, not preference.",
        ],
      },
    ],
    mistakes: [
      "Adding more breakpoints after content that changes on every request.",
      "Treating a larger context window as a substitute for removing stale content.",
      "Summarizing away source references that a later step needs for citations.",
    ],
    references: [refs.caching, refs.contextEditing, refs.compaction, refs.memory],
    related: ["agent-architecture-patterns", "evaluation-design"],
  },
  {
    slug: "mcp-security",
    certificationId: "ccar-p",
    title: "MCP security: authorization, least privilege and prompt injection",
    description:
      "A practical security model for connecting Claude to tools through the Model Context Protocol, covering token handling, scoping and untrusted content.",
    status: "published",
    lastReviewed: "2026-12-17",
    domainIds: ["integration", "governance"],
    intro: [
      "MCP gives a model a standard way to call tools and read resources. That convenience puts three things in one place: untrusted text, credentials and the ability to act.",
      "Good designs assume the model can be persuaded by what it reads and put the real controls outside it.",
    ],
    objectives: [
      "Explain why token passthrough is forbidden and what to do instead.",
      "Scope tools to the task and enforce limits where actions happen.",
      "Identify the injection surface of an architecture and layer defenses.",
    ],
    sections: [
      {
        id: "tokens",
        heading: "Tokens belong to one audience",
        paragraphs: [
          "The MCP authorization specification requires servers to accept only tokens issued for them and forbids passing a client's token through to downstream APIs. Clients identify the intended server with the resource parameter, and tokens must not be sent in query strings.",
          "If a server calls another API, it obtains its own token for that API. Passthrough hides who is acting, bypasses controls such as rate limits and weakens the audit trail.",
        ],
        code: {
          caption: "Token boundaries",
          content:
            "client --(token A: audience = MCP server)--> MCP server\nMCP server --(token B: audience = reporting API)--> reporting API\n\nNever forward token A to the reporting API.",
        },
      },
      {
        id: "least-privilege",
        heading: "Least privilege and minimal footprint",
        paragraphs: [
          "Expose only the tools a use case needs. A tool that is not available cannot be misused, whatever text the model reads.",
        ],
        bullets: [
          "Separate read tools from tools with side effects.",
          "Derive tenant and user identity from authentication, never from model-chosen arguments.",
          "Enforce money limits and approvals inside the tool or a pre-call hook.",
        ],
      },
      {
        id: "injection",
        heading: "Treat retrieved and returned text as data",
        paragraphs: [
          "Documents, web pages, tool results and third-party server responses can all contain instructions. Put them in tool results, encode them clearly as data, tell the model in the system prompt how to treat instructions found there, and screen high-risk content before it reaches the main model.",
          "No single measure is complete. The design should still be safe if one injection succeeds, which is why capability limits matter most.",
        ],
      },
      {
        id: "tradeoffs",
        heading: "Choosing a connection mechanism",
        paragraphs: [
          "MCP is not always the right answer. Match the mechanism to latency, security and state requirements.",
        ],
        table: {
          caption: "Connection mechanisms",
          columns: ["Mechanism", "Strength", "Cost"],
          rows: [
            [
              "MCP server",
              "Reusable across clients with a common contract",
              "Another service to secure and operate",
            ],
            [
              "Direct API or CLI call",
              "Fewest moving parts and lowest overhead",
              "Integration is specific to one application",
            ],
            [
              "Agent handoff",
              "Delegates a stateful, multi-step capability",
              "Hardest to observe and to bound",
            ],
          ],
        },
      },
    ],
    mistakes: [
      "Relying on a system prompt as the access control.",
      "Giving one service account access to every tenant.",
      "Trusting tool descriptions and results from servers you did not review.",
    ],
    references: [refs.mcpAuth, refs.mcpSecurity, refs.injection],
    related: ["agent-architecture-patterns", "evaluation-design"],
  },
  {
    slug: "evaluation-design",
    certificationId: "ccar-p",
    title: "Designing evaluations for Claude systems",
    description:
      "Success criteria, grader selection, LLM judge bias and experiments that separate real improvements from noise.",
    status: "published",
    lastReviewed: "2026-12-17",
    domainIds: ["evaluation"],
    intro: [
      "An evaluation exists to support a decision: ship this prompt, adopt this model, pass this release. Start from the decision and work backwards to the metric.",
      "The most common gap is not a lack of tests but tests that measure something other than what failed.",
    ],
    objectives: [
      "Write measurable success criteria from a business outcome.",
      "Pick code, model or human grading for each criterion.",
      "Design comparisons that account for run-to-run variation.",
    ],
    sections: [
      {
        id: "criteria",
        heading: "Make success criteria specific",
        paragraphs: [
          '"The answers should be good" cannot gate a release. "Routing accuracy of at least a stated threshold on last month\'s traffic, with no drop on any exception type" can. Cover the dimensions that matter for the use case: accuracy, groundedness, latency, cost, safety and security.',
        ],
      },
      {
        id: "graders",
        heading: "Choose the cheapest reliable grader",
        paragraphs: ["Combine grader types and check the automated ones against people."],
        table: {
          caption: "Grader types",
          columns: ["Grader", "Use for", "Watch for"],
          rows: [
            [
              "Code-based",
              "Exact labels, schemas, tool calls, limits",
              "Brittleness when many answers are valid",
            ],
            [
              "Model-based",
              "Open-ended quality against a rubric",
              "Position, verbosity and self-preference bias, and drift",
            ],
            ["Human", "Calibration and high-stakes judgment", "Cost, speed and disagreement between raters"],
          ],
        },
      },
      {
        id: "experiments",
        heading: "Compare configurations fairly",
        paragraphs: [
          "Run both candidates on the same cases, run each case several times, and look at the spread before the average. Change one thing at a time. Keep a regression suite that should stay near 100% apart from a capability suite that measures progress.",
        ],
        code: {
          caption: "A readable comparison",
          content:
            "cases: same 200 for A and B\ntrials per case: 3\nreport: pass rate per variant, per category, and variation across trials\ndecide: only if the gap is larger than the variation",
        },
      },
      {
        id: "production",
        heading: "Close the loop from production",
        paragraphs: [
          "Turn incidents and reviewer disagreements into new cases. Refresh the set when traffic changes, otherwise a stable score can hide a changing world.",
        ],
      },
    ],
    mistakes: [
      "Gating a release on a single run of a small set.",
      "Trusting an LLM judge that was never compared with human labels.",
      "Measuring fluency when the failure was an outdated or unsupported fact.",
    ],
    references: [refs.developTests, refs.evals],
    related: ["context-engineering", "mcp-security"],
  },
  {
    slug: "agent-architecture-patterns",
    certificationId: "ccar-p",
    title: "Workflows, agents and runtimes: choosing a Claude architecture",
    description:
      "When to use a workflow or an agent, how orchestrators fail, and how deployment constraints shape the choice of agent runtime.",
    status: "published",
    lastReviewed: "2026-12-17",
    domainIds: ["design"],
    intro: [
      "Architecture questions usually hide one deciding constraint. Find it first, then choose the simplest design that satisfies it and name what you give up.",
    ],
    objectives: [
      "Distinguish workflows from agents and pick by predictability.",
      "Design orchestrator and subagent boundaries that expose failure.",
      "Select an agent runtime under residency and ownership constraints.",
    ],
    sections: [
      {
        id: "workflow-agent",
        heading: "Workflows before agents",
        paragraphs: [
          "A workflow runs model calls along code-defined paths. An agent lets the model direct its own steps and tool use. Prefer the workflow when the steps are known, since it is cheaper and easier to test.",
        ],
        table: {
          caption: "Common workflow patterns",
          columns: ["Pattern", "Use when"],
          rows: [
            ["Prompt chaining", "A task splits into fixed sequential steps"],
            ["Routing", "Inputs fall into categories that need different handling"],
            ["Parallelization", "Independent subtasks or several opinions are useful"],
            ["Orchestrator-workers", "Subtasks cannot be listed in advance"],
            ["Evaluator-optimizer", "Clear criteria exist and revision improves results"],
          ],
        },
      },
      {
        id: "boundaries",
        heading: "Orchestration fails at the boundaries",
        paragraphs: [
          "Each subagent has its own context, so it knows only what it is given and the caller sees only what it returns. Define both sides.",
        ],
        bullets: [
          "State the objective, scope and output format in each delegation.",
          "Return status and source references, not only prose.",
          "Check in code that every planned branch reported.",
        ],
      },
      {
        id: "runtime",
        heading: "Runtime and deployment surface",
        paragraphs: [
          "A hand-written Messages API loop gives full control and full responsibility. The Agent SDK runs in a process you operate. Claude Managed Agents hosts the loop, sandbox and session state for you, is in beta, and is not available on every cloud surface or eligible for zero data retention. Check current availability before committing to it.",
        ],
      },
      {
        id: "tradeoffs",
        heading: "State the trade-off",
        paragraphs: [
          "A recommendation is complete when it names the constraint that decided it, the cost accepted and the residual risk. An option that claims to satisfy conflicting requirements at no cost deserves suspicion.",
        ],
      },
    ],
    mistakes: [
      "Using a multi-agent design for a fixed pipeline.",
      "Assuming every feature exists on every deployment surface.",
      "Confusing data retention settings with data residency.",
    ],
    references: [refs.agents, refs.subagents, refs.managedAgents, refs.agentSdk],
    related: ["context-engineering", "mcp-security"],
  },
];

export default guides;
