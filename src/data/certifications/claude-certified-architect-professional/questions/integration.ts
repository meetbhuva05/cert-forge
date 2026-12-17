import { defineDomain } from "./define";

export default defineDomain("integration", [
  {
    id: "saas-least-privilege",
    objective: "least-privilege",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      "The customer-facing assistant is connected to all 60 tools, including tenant deletion and billing adjustment used by internal staff. What should change first?",
    options: [
      [
        "prompt",
        false,
        "Keep all tools and instruct the model never to use administrative ones.",
        "An instruction is not an access control and can fail or be manipulated.",
      ],
      [
        "remove",
        true,
        "Expose to the assistant only the read and report-scheduling tools it needs, enforced by the server for this client, and serve administration tools separately.",
        "Removing capability is the strongest control. A tool the assistant cannot call cannot be triggered by error or injected text.",
      ],
      [
        "defer",
        false,
        "Load administrative tools lazily through tool search.",
        "Deferred loading saves context but the tools remain callable.",
      ],
      [
        "log",
        false,
        "Keep all tools and alert when an administrative tool is used.",
        "Detection after the fact does not prevent a deletion.",
      ],
    ],
    why: "Least privilege and minimal footprint: connect only what the task requires, and enforce it outside the model.",
    refs: ["mcpSecurity", "toolSearch"],
  },
  {
    id: "saas-token-passthrough",
    objective: "authz",
    level: "hard",
    scenario: "saas-analytics",
    prompt: "Review this request flow. Which change closes the most serious authorization weakness?",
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
        "Move the token into a query parameter so the MCP server can log it for audit.",
        "Access tokens must not be placed in query strings, and logging them widens exposure.",
      ],
      [
        "service",
        false,
        "Replace the user token with one long-lived service credential that can read every tenant.",
        "This removes per-user authorization and makes one leaked secret expose all customers.",
      ],
      [
        "validate",
        false,
        "Keep the flow and ask the model to double-check tenant_id before each call.",
        "The model is not an authorization boundary and can be influenced by the text it reads.",
      ],
      [
        "audience",
        true,
        "Issue each hop a token intended for that recipient, and derive the tenant from the verified token rather than from a model-supplied argument.",
        "The MCP specification forbids accepting or passing through tokens not issued for the server, and tenant identity must come from authenticated context that the model cannot choose.",
      ],
    ],
    why: "Each service should accept only tokens issued for it, and authorization decisions, including which tenant, must be made deterministically from authenticated identity.",
    refs: ["mcpAuth", "mcpSecurity"],
  },
  {
    id: "retail-latency",
    objective: "constraint",
    level: "easy",
    scenario: "retail-support",
    prompt:
      "Customers complain that replies take too long to appear, although total generation time is acceptable and answer quality scores are high. Which change relieves the binding constraint at least cost to quality?",
    options: [
      [
        "smaller",
        false,
        "Move all traffic to the smallest model.",
        "This may be faster but risks the quality that is currently acceptable.",
      ],
      [
        "stream",
        true,
        "Stream the response and keep the stable prompt prefix cached.",
        "Streaming shows text as it is produced and caching reduces the time spent reprocessing the fixed prompt, with no change to the model or the content.",
      ],
      [
        "strip",
        false,
        "Remove the returns policy from the system prompt.",
        "This breaks a stated requirement to follow the current policy.",
      ],
      [
        "batch",
        false,
        "Send chats through the Message Batches API.",
        "Batch processing is asynchronous and unsuitable for a live conversation.",
      ],
    ],
    why: "Name the constraint precisely: here it is perceived time to first output. Choose the change that addresses it without trading away what already works.",
    refs: ["caching", "batch"],
  },
  {
    id: "saas-monitoring",
    objective: "monitoring",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      'For a week, a query tool returned empty results for one large customer after a schema change. The assistant replied "no data found", and dashboards showing request success rate and latency stayed green. What instrumentation would have surfaced this?',
    options: [
      [
        "uptime",
        false,
        "A higher-frequency uptime check on the API endpoint.",
        "The endpoint was up the whole time.",
      ],
      [
        "tokens",
        false,
        "A daily report of total tokens used.",
        "Aggregate tokens would hide a failure affecting one tenant and one tool.",
      ],
      [
        "semantic",
        true,
        "Per-tool, per-tenant tracing of results, with alerts on shifts such as empty-result rate, alongside scheduled checks with known expected answers.",
        "The calls succeeded technically. Only monitoring what the tools returned, and probing known cases, detects a correct-looking but wrong outcome.",
      ],
      [
        "thumbs",
        false,
        "A monthly review of user satisfaction ratings.",
        "This is too slow and too coarse to localize the fault.",
      ],
    ],
    why: "Agentic systems can fail while every infrastructure metric looks healthy. Trace tool inputs and outputs and monitor outcome-level signals.",
    refs: ["evals"],
  },
  {
    id: "care-retrieval",
    objective: "retrieval",
    level: "hard",
    scenario: "care-knowledge",
    prompt: "Which retrieval design best fits this corpus and query pattern?",
    options: [
      [
        "full",
        false,
        "Put all 40,000 documents in the prompt with prompt caching.",
        "That is far beyond what fits, and it would expose content the user may not be allowed to see.",
      ],
      [
        "vector",
        false,
        "Embed whole documents once a quarter and use semantic search only.",
        "Quarterly refresh leaves superseded protocols in use, and semantic search alone can miss exact codes.",
      ],
      [
        "filter-prompt",
        false,
        "Retrieve from all documents and instruct the model not to reveal restricted ones.",
        "Restricted content in context can leak. Access control belongs in retrieval.",
      ],
      [
        "hybrid",
        true,
        "An indexed pipeline that adds chunk context before embedding, combines semantic with keyword (BM25) search, reranks, and filters by the user's permissions at query time.",
        "The corpus is too large to place in context, exact identifiers favor keyword matching, contextualized chunks improve recall, and permission filtering must happen before content reaches the model.",
      ],
    ],
    why: "Choose retrieval from corpus size, query shape, freshness and access rules. Small, static corpora can go straight into context; large, permissioned, changing ones need an index.",
    refs: ["retrieval", "injection"],
  },
  {
    id: "saas-discovery",
    objective: "discovery",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      "After trimming administrative tools, 35 reporting tools remain and their definitions dominate input tokens, although a typical question uses two or three. Which approach fits?",
    options: [
      [
        "merge",
        false,
        "Merge all 35 tools into one tool with a free-form command argument.",
        "This hides the contract from the model and weakens validation and authorization.",
      ],
      [
        "search",
        true,
        "Keep a few common tools loaded and defer the rest behind tool search, then compare accuracy and latency with evaluations.",
        "Progressive discovery loads definitions only when needed. The extra lookup step is a trade-off that should be measured.",
      ],
      [
        "all",
        false,
        "Keep loading every definition and rely on a larger context window.",
        "Cost and tool-selection confusion continue to grow with each added tool.",
      ],
      [
        "drop",
        false,
        "Remove every tool used less than once a day.",
        "This removes capability customers need instead of fixing how it is loaded.",
      ],
    ],
    why: "When the tool surface is large and use per request is small, progressive disclosure usually beats loading everything, at the cost of a discovery step.",
    refs: ["toolSearch", "skills"],
  },
  {
    id: "retail-retry",
    objective: "reliability",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "During a sale, the model API returns 429 responses, and the client immediately retries each one in a tight loop. Error volume climbs. Which two changes address the pattern? (Select two.)",
    options: [
      [
        "parallel",
        false,
        "Send each request twice in parallel and use whichever succeeds.",
        "This doubles the demand on an already throttled limit.",
      ],
      [
        "backoff",
        true,
        "Wait as directed by the retry-after header, using exponential backoff with jitter.",
        "Respecting the server's guidance stops retries from adding to the load that caused throttling.",
      ],
      [
        "drop",
        false,
        "Treat 429 as a permanent error and never retry.",
        "Rate limiting is transient, so giving up loses work that would succeed shortly.",
      ],
      [
        "shape",
        true,
        "Queue requests and limit concurrency to stay within rate limits, with a degraded response path when the queue is long.",
        "Shaping demand prevents bursts from becoming failures and gives customers predictable behavior.",
      ],
      [
        "keys",
        false,
        "Rotate between several API keys in the same organization to avoid the limit.",
        "New keys in the same organization do not create capacity, and limits are not meant to be bypassed this way.",
      ],
    ],
    why: "Read the error type and respond to it. Throttling calls for backoff that honors server guidance, plus admission control upstream.",
    refs: ["errors"],
  },
]);
