import { defineDomain } from "./define";

export default defineDomain("integration", [
  {
    id: "saas-least-privilege",
    objective: "least-privilege",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      "The customer-facing assistant connects to one MCP server that exposes 60 tools, among them tenant deletion and billing adjustment. Support staff reach the same server through an internal console and keep needing every tool. Security ranks one requirement first: text stored in a customer's records must never be able to cause an administrative action. Below that, the platform team prefers to keep operating a single server, and product would like no added confirmation step for customers.\n\nWhat should you recommend?",
    options: [
      [
        "prompt",
        false,
        "List every tool to all sessions, and forbid administrative calls in the system prompt",
        "An instruction is not an access control. Injected text can override it, which fails the first-ranked requirement.",
      ],
      [
        "remove",
        true,
        "List and execute administrative tools only for a verified staff identity",
        "The server enforces the limit from who is calling, so no text the assistant reads can reach an administrative tool. One server remains, staff keep their tools, and customers see no new step.",
      ],
      [
        "defer",
        false,
        "List administrative tools to all sessions only through on-demand tool search",
        "Deferred loading saves context, but a customer session can still discover and call the tools.",
      ],
      [
        "log",
        false,
        "Execute every call, and alert when a customer session runs an administrative tool",
        "An alert arrives after the deletion or adjustment has happened, so it does not prevent the action.",
      ],
    ],
    why: "The first-ranked requirement needs the capability to be absent from customer sessions, enforced outside the model. A single server can do that by authorizing each caller, so the lower preferences are met as well.",
    refs: ["mcpSecurity", "toolSearch"],
    version: 2,
  },
  {
    id: "saas-token-passthrough",
    objective: "authz",
    level: "hard",
    scenario: "saas-analytics",
    prompt:
      "Security review of the flow below sets two conditions: the reporting API must authorize each request for the individual user, and nothing written in a customer's records may change which tenant is read. Engineering would rather not add token-exchange work, but ranks that below both conditions.\n\nWhich design should you approve?",
    exhibit: {
      title: "Proposed request flow",
      kind: "data",
      content:
        "1. Browser sends the user's access token to the application (audience: app)\n2. Application forwards the same token to the MCP server\n3. MCP server forwards the same token to the reporting API\n4. Tool arguments include a tenant_id chosen by the model",
    },
    options: [
      [
        "query",
        false,
        "Forward the user's token at each hop, and take the tenant from its verified claims",
        "The tenant is safe, but each service still accepts a token that was not issued for it, which the MCP authorization specification forbids.",
      ],
      [
        "service",
        false,
        "Give each hop its own service credential, and take the tenant from the tool argument",
        "This loses per-user authorization at the API and lets the model choose the tenant.",
      ],
      [
        "validate",
        false,
        "Forward the user's token at each hop, and have the model confirm the tenant first",
        "The token is still passed through, and the model is not an authorization boundary.",
      ],
      [
        "audience",
        true,
        "Issue a token for each recipient, and take the tenant from its verified claims",
        "Each service accepts only a token meant for it while the user's identity is preserved, and the tenant comes from authenticated data the model cannot choose.",
      ],
    ],
    why: "Both conditions rank above the wish to avoid extra work. That requires a token issued for each recipient and a tenant derived from authenticated identity rather than from a model-supplied argument.",
    refs: ["mcpAuth", "mcpSecurity"],
    version: 2,
  },
  {
    id: "retail-latency",
    objective: "constraint",
    level: "easy",
    scenario: "retail-support",
    prompt:
      "Customers say replies take too long to appear. Total generation time is acceptable and quality scores are high, and both must stay that way.\n\nWhich change should you make first?",
    options: [
      [
        "smaller",
        false,
        "Move all traffic to the smallest model tier available",
        "This may be faster but risks the quality that is currently acceptable.",
      ],
      [
        "stream",
        true,
        "Stream the response and keep the stable prefix cached",
        "Streaming shows text as it is produced and caching reduces the time spent reprocessing the fixed prompt, with no change to the model or the content.",
      ],
      [
        "strip",
        false,
        "Remove the returns policy text from the system prompt",
        "This breaks a stated requirement to follow the current policy.",
      ],
      [
        "batch",
        false,
        "Send chat turns through the Message Batches API instead",
        "Batch processing is asynchronous and unsuitable for a live conversation.",
      ],
    ],
    why: "Name the constraint precisely: here it is perceived time to first output. Choose the change that addresses it without trading away what already works.",
    refs: ["caching", "batch"],
    version: 2,
  },
  {
    id: "saas-monitoring",
    objective: "monitoring",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      'After a schema change, a query tool returned empty results to one large customer for a week. The assistant answered "no data found", every call succeeded, and the success-rate and latency dashboards stayed green. Operations must now learn of a fault like this within a day, even when it affects a single customer, and cannot depend on users complaining.\n\nWhich instrumentation should you add?',
    options: [
      [
        "uptime",
        false,
        "Check each tool endpoint every minute, and alert on error status or slow replies",
        "The endpoint answered quickly and successfully throughout, so these checks would have stayed green.",
      ],
      [
        "tokens",
        false,
        "Trace tool results across all tenants, and alert when the overall empty rate moves",
        "One customer's failure can disappear inside the total across several hundred customers.",
      ],
      [
        "semantic",
        true,
        "Trace tool results by tenant, alert on empty-rate shifts, and probe known answers",
        "It watches what the tools return, isolates a single customer, and the probes detect a wrong answer without anyone reporting it.",
      ],
      [
        "thumbs",
        false,
        "Collect an answer rating by tenant, and review the low ratings at the end of each day",
        "This depends on users noticing and choosing to report the problem.",
      ],
    ],
    why: "The calls succeeded technically, so only monitoring of returned content, separated by tenant and backed by known-answer probes, meets both conditions.",
    refs: ["evals"],
    version: 2,
  },
  {
    id: "care-retrieval",
    objective: "retrieval",
    level: "hard",
    scenario: "care-knowledge",
    prompt:
      "Staff search a large library that changes often, mixing plain questions with exact protocol codes. Some documents are restricted by role, and restricted text must never reach a user who lacks access.\n\nWhich retrieval design should you use?",
    options: [
      [
        "full",
        false,
        "Put all 40,000 documents into every prompt and rely on prompt caching to limit cost",
        "That is far beyond what fits, and it would expose content the user may not be allowed to see.",
      ],
      [
        "vector",
        false,
        "Embed whole documents once a quarter and search them by semantic similarity only",
        "Quarterly refresh leaves superseded protocols in use, and semantic search alone can miss exact codes.",
      ],
      [
        "filter-prompt",
        false,
        "Retrieve from the whole library and instruct the model not to reveal restricted text",
        "Restricted content in context can leak. Access control belongs in retrieval.",
      ],
      [
        "hybrid",
        true,
        "Contextual chunks, semantic plus BM25 search, reranking and query-time permissions",
        "The corpus is too large to place in context, exact identifiers favor keyword matching, contextualized chunks improve recall, and permission filtering must happen before content reaches the model.",
      ],
    ],
    why: "Choose retrieval from corpus size, query shape, freshness and access rules. Small, static corpora can go straight into context; large, permissioned, changing ones need an index.",
    refs: ["retrieval", "injection"],
    version: 2,
  },
  {
    id: "saas-discovery",
    objective: "discovery",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      "With administrative tools removed, 35 reporting tools remain. Their definitions take up most of each request's input context, although a typical question uses two or three. Some rarely used tools serve contracts that require them, and a release must not silently lower answer quality.\n\nWhat should you do?",
    options: [
      [
        "merge",
        false,
        "Merge the tools into one command tool, and gate releases on an eval set",
        "A free-form command hides each tool's contract from the model and weakens validation and authorization.",
      ],
      [
        "search",
        true,
        "Defer rare tools behind tool search, and gate releases on an eval set",
        "Definitions load only when needed, every tool stays available, and the eval gate catches a drop in quality from the extra discovery step.",
      ],
      [
        "all",
        false,
        "Cache all 35 definitions behind a breakpoint, and gate releases on an eval set",
        "Caching lowers the price of repeated input, but the definitions still occupy the context.",
      ],
      [
        "drop",
        false,
        "Keep the ten most used tools only, and gate releases on an eval set",
        "Removing tools breaks the contracts that require the rarely used ones.",
      ],
    ],
    why: "The problem is context taken by definitions that a request rarely uses. Loading them on demand solves it without removing capability, and an evaluation gate protects quality.",
    refs: ["toolSearch", "skills"],
    version: 2,
  },
  {
    id: "retail-retry",
    objective: "reliability",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "During a sale the model API returns 429 responses, the client retries each one immediately, and error volume climbs. Customers should get predictable behaviour even while demand exceeds the limit.\n\nWhich two changes should you make? (Select two.)",
    options: [
      [
        "parallel",
        false,
        "Send every request twice in parallel and use whichever one succeeds first",
        "This doubles the demand on an already throttled limit.",
      ],
      [
        "backoff",
        true,
        "Wait as the retry-after header directs, with exponential backoff and jitter",
        "Respecting the server's guidance stops retries from adding to the load that caused throttling.",
      ],
      [
        "drop",
        false,
        "Treat each 429 as a permanent error and show the failure without retrying",
        "Rate limiting is transient, so giving up loses work that would succeed shortly.",
      ],
      [
        "shape",
        true,
        "Queue and cap concurrency, with a degraded reply path when the queue is long",
        "Shaping demand prevents bursts from becoming failures and gives customers predictable behavior.",
      ],
      [
        "keys",
        false,
        "Rotate requests across several API keys that belong to the same organization",
        "New keys in the same organization do not create capacity, and limits are not meant to be bypassed this way.",
      ],
    ],
    why: "Read the error type and respond to it. Throttling calls for backoff that honors server guidance, plus admission control upstream.",
    refs: ["errors"],
    version: 2,
  },
]);
