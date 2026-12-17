import { defineDomain } from "./define";

const design = defineDomain("design", [
  {
    id: "claims-human-gate",
    objective: "delegation",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "Adjusters confirm every recommendation. Two weeks in, they approve nearly all of them within seconds. Payments cannot be reversed, adjuster time is scarce, and the sponsor wants review to mean something.\n\nWhat should you change?",
    options: [
      [
        "remind",
        false,
        "Remind adjusters in writing to read every recommendation carefully before approving it",
        "A reminder does not change the workload that produces rubber-stamping.",
      ],
      [
        "target",
        true,
        "Send risky or uncertain cases to adjusters with evidence, and audit a sample of the rest",
        "Review effort goes where an error matters, with the evidence needed to judge it, and sampling still measures the automated path.",
      ],
      [
        "remove",
        false,
        "Remove the confirmation step, since adjusters approve nearly everything that reaches them",
        "A high approval rate from hurried review says nothing about correctness, and payments cannot be reversed.",
      ],
      [
        "second",
        false,
        "Add a second adjuster to each case, so that two people confirm every recommendation made",
        "Doubling a superficial check doubles cost without making either review meaningful.",
      ],
    ],
    why: "A human checkpoint only controls risk when the reviewer has the time, context and reason to disagree.",
    refs: ["agents"],
    version: 2,
  },
  {
    id: "claims-intake-workflow",
    objective: "pattern-selection",
    level: "easy",
    scenario: "claims-intake",
    prompt:
      "Claims arrive as forms, repair estimates or free-text emails, and each kind needs its own extraction instructions. The kind is easy to tell from the document itself, and the team wants behaviour it can test per kind.\n\nWhich pattern fits best?",
    options: [
      [
        "route",
        true,
        "Classify each submission, then route it to a prompt written for that kind",
        "Routing separates distinct input categories so each prompt can be specific and tested on its own.",
      ],
      [
        "one",
        false,
        "Write one long prompt that covers every kind of submission and its exceptions",
        "Instructions for one type interfere with the others and the prompt becomes hard to change safely.",
      ],
      [
        "agent",
        false,
        "Give one agent every tool and let it choose how to process each submission",
        "The steps are known in advance, so open-ended autonomy adds cost and unpredictability.",
      ],
      [
        "vote",
        false,
        "Run one generic prompt five times and keep the answer that appears most often",
        "Voting repeats the same missing instructions and multiplies cost.",
      ],
    ],
    why: "Use the simplest workflow that matches the structure of the input: known categories call for routing.",
    refs: ["agents"],
    version: 2,
  },
  {
    id: "retail-deterministic-limit",
    objective: "e2e-evaluation",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "A design review finds that the only thing stopping a refund above the supervisor threshold is a sentence in the system prompt. Testing so far has shown no violation, and the team prefers not to touch the refund service.\n\nHow should you assess this?",
    options: [
      [
        "fine",
        false,
        "Acceptable, provided the sentence is clear, emphatic and placed first in the prompt",
        "Emphasis raises adherence but never makes it guaranteed.",
      ],
      [
        "gap",
        true,
        "A gap: the refund service itself must enforce the limit and require approval",
        "A business rule with financial consequences belongs in code that the model cannot talk its way past.",
      ],
      [
        "model",
        false,
        "A gap: a more capable model is needed before the instruction becomes reliable",
        "A stronger model still produces probabilistic behavior.",
      ],
      [
        "monitor",
        false,
        "Acceptable, provided refunds above the threshold are reviewed by a lead each month",
        "Detection weeks later does not prevent the payment.",
      ],
    ],
    why: "Evaluate an architecture by asking what happens when the model does the wrong thing. Hard limits need deterministic enforcement.",
    refs: ["permissions", "agents"],
    version: 2,
  },
  {
    id: "diligence-parallel",
    objective: "orchestration",
    level: "medium",
    scenario: "diligence-research",
    prompt:
      "One agent reviews many independent document sets in sequence. It is slow, and its context fills before the last sets are reached. Coverage of every set matters more than token cost.\n\nWhich decomposition should you choose?",
    options: [
      [
        "workers",
        true,
        "Give each set to its own subagent with a clear brief, then combine structured findings",
        "Independent work runs in parallel and each subagent keeps its own reading out of the orchestrator's context.",
      ],
      [
        "shared",
        false,
        "Give every set to several subagents, which then discuss all of them until they agree",
        "Everyone reading everything multiplies tokens and keeps the context problem.",
      ],
      [
        "bigger",
        false,
        "Keep the single agent and instruct it to skim each set so that the context lasts longer",
        "Skimming trades completeness for speed in a task where missed clauses matter.",
      ],
      [
        "chain",
        false,
        "Chain agents in sequence, each passing its full transcript on to the agent that follows",
        "Passing transcripts along grows context at every hop and stays sequential.",
      ],
    ],
    why: "Parallel subagents help when subtasks are independent and can return compact results.",
    refs: ["subagents", "agents"],
    version: 2,
  },
  {
    id: "logistics-surface-batch",
    objective: "surface-runtime",
    level: "easy",
    scenario: "logistics-migration",
    prompt:
      "A nightly job summarizes tens of thousands of shipment exception notes. No tools are involved, the summaries are read the next morning, and finance ranks cost above speed of any single response.\n\nWhich surface should you use?",
    options: [
      [
        "batch",
        true,
        "The Message Batches API, submitting the night's requests together",
        "The work is large, asynchronous and not latency-sensitive, which is what batch processing is for.",
      ],
      [
        "stream",
        false,
        "The Messages API with streaming, sending one request for each note",
        "Streaming improves perceived latency for a waiting user, and nobody is waiting.",
      ],
      [
        "agents",
        false,
        "Claude Managed Agents, opening one hosted session for each note",
        "An agent runtime adds overhead to a single-step transformation.",
      ],
      [
        "code",
        false,
        "Claude Code run interactively over a folder that holds all the notes",
        "An interactive coding tool is not a production data pipeline.",
      ],
    ],
    why: "Match the surface to the latency need and the shape of the work.",
    refs: ["batch"],
    version: 2,
  },
  {
    id: "care-no-llm",
    objective: "value",
    level: "easy",
    scenario: "care-knowledge",
    prompt:
      "A stakeholder asks for Claude to work out weight-based dose limits, which the hospital's pharmacy system already computes exactly. Clinicians still want the limit explained next to the relevant protocol.\n\nWhat should you recommend?",
    options: [
      [
        "tool",
        true,
        "Fetch the limit from the pharmacy system by tool, and let Claude present it in context",
        "The system of record supplies the number and Claude adds value where language is the problem.",
      ],
      [
        "compute",
        false,
        "Give Claude the dosing tables, and let it calculate each limit and show the working",
        "Re-deriving an authoritative value introduces avoidable error.",
      ],
      [
        "finetune",
        false,
        "Show Claude past medication orders, and let it predict the usual limit for the patient",
        "A prediction is not acceptable for an exact safety limit.",
      ],
      [
        "drop",
        false,
        "Keep Claude away from any request that mentions medication, including protocol lookups",
        "Presenting protocol information is a reasonable use when facts come from a reliable source.",
      ],
    ],
    why: "Put deterministic computation in deterministic systems and use the model for interpretation and communication.",
    refs: ["agents"],
    version: 2,
  },
  {
    id: "treasury-reversibility",
    objective: "delegation",
    level: "hard",
    scenario: "treasury-ops",
    prompt:
      "An agent investigates failed payments and proposes repairs. An executed repair moves funds and is hard to reverse. Operations wants investigation to be as automated as the risk allows.\n\nWhich allocation of work should you choose?",
    options: [
      [
        "split",
        true,
        "Claude investigates and drafts; an analyst approves; the payment system executes",
        "Investigation is delegated while authority over an irreversible financial action stays with a person.",
      ],
      [
        "auto-small",
        false,
        "Claude investigates and executes any repair that it describes as being low in risk",
        "Self-assessed risk is not a control over money movement.",
      ],
      [
        "manual",
        false,
        "Analysts investigate and decide; Claude only formats the notes that they have written",
        "This gives up most of the benefit, since investigation is read-only and safe to delegate.",
      ],
      [
        "after",
        false,
        "Claude investigates and executes; analysts review a report of the repairs each day",
        "Review after execution cannot stop a wrong payment.",
      ],
    ],
    why: "Delegate by reversibility and accountability: read and propose freely, gate the action that cannot be undone.",
    refs: ["agents", "permissions"],
    version: 2,
  },
]);

const prompting = defineDomain("prompting", [
  {
    id: "care-grounding",
    objective: "technique",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "Answers about clinical procedures sometimes contain details that are not in the retrieved protocol text. Clinicians prefer no answer to an unsupported one.\n\nWhich change addresses this most directly?",
    options: [
      [
        "ground",
        true,
        "Require support from quoted or cited passages, and an admission when none covers it",
        "Grounding with citations and an explicit way to answer 'not covered' removes the pressure to fill gaps.",
      ],
      [
        "confident",
        false,
        "Instruct the model to answer with more confidence so that clinicians can act quickly",
        "Confidence in tone does not add supporting evidence.",
      ],
      [
        "shorter",
        false,
        "Limit every answer to two sentences so that there is little room for extra details",
        "Short answers can still be unsupported.",
      ],
      [
        "temperature",
        false,
        "Ask the same question three times and show clinicians the longest of the answers",
        "Length is unrelated to support in the source.",
      ],
    ],
    why: "Tie claims to sources and give the model a legitimate way to say the answer is not there.",
    refs: ["citations"],
    version: 2,
  },
  {
    id: "diligence-long-docs",
    objective: "context-economics",
    level: "medium",
    scenario: "diligence-research",
    prompt:
      "One request carries several long contracts and a single question about them. Analysts need to know which contract each statement came from.\n\nWhich arrangement should you use?",
    options: [
      [
        "docs-first",
        true,
        "Documents first, each delimited and labelled with its source, then the question",
        "Long material first with the question at the end, and clear document boundaries, helps Claude use the right source.",
      ],
      [
        "question-first",
        false,
        "Question first, then the contracts appended one after another without separators",
        "Undelimited text makes it hard to tell which contract a statement came from.",
      ],
      [
        "interleave",
        false,
        "Question split into parts, with one part placed between each pair of contracts",
        "Repeating fragments of the question adds noise.",
      ],
      [
        "summaries",
        false,
        "Contracts replaced by their one-line titles, then the question asked about those",
        "The model cannot answer from content it never receives.",
      ],
    ],
    why: "Structure long context so sources are identifiable and the task comes after the material.",
    refs: ["longContext"],
    version: 2,
  },
  {
    id: "retail-examples",
    objective: "system-prompt",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "The system prompt holds one example conversation, and the agent now copies its wording even when the situation differs. The team still wants a consistent tone.\n\nWhich revision should you make?",
    options: [
      [
        "diverse",
        true,
        "Give several varied examples marked as illustrations, and state what they share",
        "Variety shows what should stay constant and what should change, so one example is not treated as a template.",
      ],
      [
        "delete-all",
        false,
        "Delete all the tone guidance and let the model choose a voice for each customer",
        "This removes the consistency the example was added to provide.",
      ],
      [
        "forbid",
        false,
        "Keep the one example and add an instruction that it must never be imitated at all",
        "Showing text while forbidding it sends a conflicting signal.",
      ],
      [
        "repeat",
        false,
        "Include the same example twice so that its underlying intent comes across clearly",
        "Repetition strengthens the imitation.",
      ],
    ],
    why: "Examples are strong signals. Make them diverse and relevant so the model generalizes the right trait.",
    refs: ["promptPractices"],
    version: 2,
  },
  {
    id: "dev-ttl",
    objective: "caching",
    level: "hard",
    scenario: "dev-platform",
    prompt:
      "Developer requests reuse a large shared instruction block and usually arrive 10 to 30 minutes apart. Cache reads are rare. Cost matters, and any change must be justified by measurement.\n\nWhich change should you evaluate?",
    options: [
      [
        "hour",
        true,
        "Use the one-hour lifetime for the block, weighing write cost against reads",
        "Gaps longer than the default five-minute lifetime expire the entry; a longer lifetime can pay off despite costlier writes.",
      ],
      [
        "more-breakpoints",
        false,
        "Add more breakpoints inside the block, weighing write cost against reads",
        "Extra breakpoints do not extend how long an entry lives.",
      ],
      [
        "timestamp",
        false,
        "Add the current time to the block so that the cached copy is kept fresh",
        "A changing prefix prevents any cache hit.",
      ],
      [
        "compress",
        false,
        "Strip whitespace from the block so that each uncached request is smaller",
        "Slightly fewer tokens does nothing about expiry.",
      ],
    ],
    why: "Choose cache lifetime from the real gap between requests and confirm with usage data.",
    refs: ["caching"],
    version: 2,
  },
]);

const integration = defineDomain("integration", [
  {
    id: "retail-tool-payload",
    objective: "connection",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "An order tool returns the whole internal record of about two hundred fields, and long conversations now fill the context quickly. The agent occasionally needs a field outside the usual set.\n\nWhat should you change?",
    options: [
      [
        "shape",
        true,
        "Return only the needed fields, with a way to request further detail",
        "Smaller, relevant results save context and make the important values easier to use.",
      ],
      [
        "instruct",
        false,
        "Keep the full record and instruct the model to ignore unneeded fields",
        "The fields still occupy context on every later turn.",
      ],
      [
        "window",
        false,
        "Keep the full record and move to a model with a larger context window",
        "This delays the problem and keeps paying for unused data.",
      ],
      [
        "truncate",
        false,
        "Cut each tool result off after its first thousand characters of output",
        "Blind truncation can remove the value the agent was looking for.",
      ],
    ],
    why: "Design tool output for the model that reads it, not for the database that produced it.",
    refs: ["tools", "contextEditing"],
    version: 2,
  },
  {
    id: "saas-remote-mcp",
    objective: "connection",
    level: "easy",
    scenario: "saas-analytics",
    prompt:
      "One MCP server must serve many customers' clients across the network, with authorization for each individual user.\n\nWhich transport should you use?",
    options: [
      [
        "http",
        true,
        "Streamable HTTP with the authorization flow defined for HTTP",
        "A remote, multi-user server needs a network transport and token-based authorization.",
      ],
      [
        "stdio",
        false,
        "stdio, with the server started as a subprocess of each client",
        "stdio suits local servers started by the client, not a shared hosted service.",
      ],
      [
        "files",
        false,
        "Shared-folder files, with one request and response per file",
        "This is not an MCP transport and gives no authorization model.",
      ],
      [
        "email",
        false,
        "Email messages, with each tool call sent to a service desk",
        "This cannot serve interactive tool use.",
      ],
    ],
    why: "Use stdio for local processes and Streamable HTTP for remote services.",
    refs: ["mcpTransports", "mcpAuth"],
    version: 2,
  },
  {
    id: "claims-idempotency",
    objective: "reliability",
    level: "hard",
    scenario: "claims-intake",
    prompt:
      "The network times out after the agent asks the claims system to create a record, so nobody knows whether it was created. Duplicates cause duplicate payments.\n\nWhich design handles this safely?",
    options: [
      [
        "idempotent",
        true,
        "Send a stable idempotency key, so that retries cannot duplicate it",
        "The receiving system can recognize the repeat, which makes retrying safe.",
      ],
      [
        "retry-blind",
        false,
        "Retry at once and keep retrying until a success response arrives",
        "Each attempt may create another record.",
      ],
      [
        "ask-model",
        false,
        "Ask the model whether it judges that the record was probably created",
        "The model has no knowledge of what happened on the other system.",
      ],
      [
        "ignore",
        false,
        "Assume that the write succeeded and continue with the next step",
        "A missing record would go unnoticed.",
      ],
    ],
    why: "Side effects need idempotency in code; the model cannot resolve an unknown outcome.",
    refs: ["errors"],
    version: 2,
  },
  {
    id: "care-hybrid",
    objective: "retrieval",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "Semantic search misses passages when staff quote an exact protocol code, while plain-language questions already work well.\n\nWhich retrieval change should you make?",
    options: [
      [
        "hybrid",
        true,
        "Add BM25 keyword search and rank it together with the embedding results",
        "Lexical search catches exact identifiers that embeddings can blur.",
      ],
      [
        "bigger-chunks",
        false,
        "Make each chunk an entire manual, so that no code can fall between chunks",
        "Huge chunks dilute relevance and fill the context.",
      ],
      [
        "more-temperature",
        false,
        "Ask the model to infer the intended passage from the code that was quoted",
        "Guessing is not retrieval.",
      ],
      [
        "remove-codes",
        false,
        "Strip codes out of each query, so that only the plain language is searched",
        "This discards the most precise signal the user gave.",
      ],
    ],
    why: "Exact identifiers and meaning are different signals; hybrid retrieval uses both.",
    refs: ["retrieval"],
    version: 2,
  },
  {
    id: "dev-context-tools",
    objective: "discovery",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "Developers connect many MCP servers, and tool definitions now take a large share of every request before any work starts. All of the tools are needed at some point.\n\nWhat should you introduce?",
    options: [
      [
        "search",
        true,
        "Tool search that loads definitions on demand, with frequent ones kept",
        "Deferred loading reduces fixed context and can help tool selection when the catalog is large.",
      ],
      [
        "window",
        false,
        "A larger context window, accepting the cost of loading every definition",
        "The definitions cost tokens on every call and compete for attention.",
      ],
      [
        "rename",
        false,
        "Two-character tool names, so that every definition takes less room",
        "Cryptic names harm selection and save very little.",
      ],
      [
        "all-in-prompt",
        false,
        "A copy of the tool documentation in the system prompt for reference",
        "This duplicates the content that is already too large.",
      ],
    ],
    why: "Discover capabilities progressively when the catalog outgrows what every request needs.",
    refs: ["toolSearch"],
    version: 2,
  },
  {
    id: "saas-overload",
    objective: "reliability",
    level: "easy",
    scenario: "saas-analytics",
    prompt:
      "During a reporting-day spike some API calls fail with 429 and others with 529. The assistant should stay usable where it can.\n\nHow should the client respond?",
    options: [
      [
        "backoff",
        true,
        "Back off with jitter, honour retry-after and degrade gracefully if needed",
        "Both conditions are transient: one is a rate limit and the other is overload.",
      ],
      [
        "tight",
        false,
        "Retry each failed call at once, in a tight loop, until one of them succeeds",
        "Immediate retries add load and prolong the problem.",
      ],
      [
        "never",
        false,
        "Treat both codes as permanent and return the failure without any retry",
        "Users see failures that a short wait would have resolved.",
      ],
      [
        "prompt",
        false,
        "Shorten the system prompt and resend the same request with no delay",
        "A smaller prompt does not remove the need to back off.",
      ],
    ],
    why: "Classify errors, back off on transient ones and have a fallback experience.",
    refs: ["errors", "rateLimits"],
    version: 2,
  },
  {
    id: "treasury-audit",
    objective: "monitoring",
    level: "medium",
    scenario: "treasury-ops",
    prompt:
      "An auditor asks how one repair proposal was produced, and the logs hold only the final proposal text. Sensitive fields must stay protected.\n\nWhat must you add?",
    options: [
      [
        "trace",
        true,
        "A linked trace of versions, tool calls, results, proposal and approver",
        "The chain of evidence can then be reconstructed for that one case.",
      ],
      [
        "explain",
        false,
        "A later request asking the model to explain why it made that proposal",
        "A later explanation is a new generation, not a record of what happened.",
      ],
      [
        "totals",
        false,
        "A daily count of proposals made, approved, rejected and then executed",
        "Aggregates cannot answer a question about one case.",
      ],
      [
        "screenshots",
        false,
        "A practice of analysts taking screenshots of cases they think matter",
        "Manual and partial capture is not an audit trail.",
      ],
    ],
    why: "Instrument the whole loop so individual decisions can be reconstructed.",
    refs: ["agentSdk", "evals"],
    version: 2,
  },
  {
    id: "dev-secrets",
    objective: "authz",
    level: "easy",
    scenario: "dev-platform",
    prompt:
      "A shared project configuration for an MCP server contains a developer's access token in plain text, and it has been committed.\n\nWhat is the best correction?",
    options: [
      [
        "env",
        true,
        "Use an environment variable, revoke the token and issue one per person",
        "The configuration stays shareable without carrying a secret, and the leaked value stops working.",
      ],
      [
        "private",
        false,
        "Keep the token in the file and restrict the repository to private access",
        "Everyone with access still shares one identity, and history keeps the secret.",
      ],
      [
        "encode",
        false,
        "Keep the token in the file after encoding it in Base64 so it is not readable",
        "Encoding is not protection.",
      ],
      [
        "comment",
        false,
        "Keep the token in the file with a comment asking people not to copy it",
        "A comment does not restrict use.",
      ],
    ],
    why: "Secrets do not belong in shared configuration. Rotate anything that was exposed.",
    refs: ["mcpConfig", "mcpSecurity"],
    version: 2,
  },
]);

const evaluation = defineDomain("evaluation", [
  {
    id: "claims-field-metrics",
    objective: "derive-evals",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "Extraction accuracy stands at 97% overall, yet adjusters report frequent errors on handwritten repair estimates. The sponsor likes the single headline figure.\n\nWhat should the evaluation do next?",
    options: [
      [
        "slice",
        true,
        "Report accuracy by field and document type, with a target for each slice",
        "An aggregate can hide a weak slice; splitting it shows where the errors are.",
      ],
      [
        "raise",
        false,
        "Keep the single figure and raise its target from 97% to 98% or higher",
        "A higher aggregate can be met while the weak slice stays poor.",
      ],
      [
        "drop",
        false,
        "Keep the single figure and remove handwritten estimates from the test set",
        "This hides the failure instead of measuring it.",
      ],
      [
        "survey",
        false,
        "Replace the accuracy figure with a satisfaction survey sent to adjusters",
        "Opinions do not localize extraction errors.",
      ],
    ],
    why: "Evaluate the slices that matter to the business process, not only the average.",
    refs: ["developTests"],
    version: 2,
  },
  {
    id: "retail-regression",
    objective: "coverage",
    level: "easy",
    scenario: "retail-support",
    prompt:
      "A prompt edit fixed one complaint and silently broke address changes. The team releases prompt edits several times a week and wants to keep that pace.\n\nWhich practice would have caught the fault?",
    options: [
      [
        "suite",
        true,
        "Run a regression suite over every supported task before each release",
        "A fixed set of representative cases exposes side effects of a local edit.",
      ],
      [
        "one-case",
        false,
        "Test each edit against the specific complaint that prompted the change",
        "That is what allowed the other behavior to break.",
      ],
      [
        "live",
        false,
        "Release each edit to all customers and watch closely for new complaints",
        "Customers become the test suite.",
      ],
      [
        "freeze",
        false,
        "Freeze the prompt and handle later complaints outside the assistant",
        "Prompts need to change as policies change.",
      ],
    ],
    why: "Treat prompts like code: change them behind regression tests.",
    refs: ["developTests", "evals"],
    version: 2,
  },
  {
    id: "saas-outcome",
    objective: "coverage",
    level: "hard",
    scenario: "saas-analytics",
    prompt:
      "A transcript says the customer's report was scheduled, and a grader reading the transcript passes the task. Users report that nothing changed.\n\nHow should you fix the evaluation?",
    options: [
      [
        "state",
        true,
        "Also check the scheduled-report record to grade the resulting system state",
        "What matters is the outcome in the environment, not the agent's description of it.",
      ],
      [
        "ask",
        false,
        "Also ask the agent at the end of each run to confirm that it succeeded",
        "Another claim is not evidence.",
      ],
      [
        "keywords",
        false,
        "Also require the word 'scheduled' to appear in the agent's final message",
        "Wording is what already misled the grader.",
      ],
      [
        "longer",
        false,
        "Also give longer transcripts higher scores, since they show more of the work",
        "Length says nothing about whether the change happened.",
      ],
    ],
    why: "Agent evaluations should verify outcomes, not only what the agent says it did.",
    refs: ["evals"],
    version: 2,
  },
  {
    id: "care-effort",
    objective: "cost-latency",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "Simple routing questions run at the highest effort setting, which makes them slow and expensive. Routing accuracy must not fall below its current bar.\n\nHow should you change the setting?",
    options: [
      [
        "measure",
        true,
        "Test lower levels on the routing set and take the lowest that meets the bar",
        "Effort trades thoroughness for tokens and latency, and the test set shows where quality holds.",
      ],
      [
        "remove-eval",
        false,
        "Set the lowest level everywhere and skip testing so the saving starts today",
        "Harder tasks may degrade without anyone noticing.",
      ],
      [
        "keep",
        false,
        "Keep the highest level for every task, since a routing error is costly",
        "Paying for depth that a task does not need wastes money and time.",
      ],
      [
        "truncate",
        false,
        "Keep the highest level and cut each response off after a fixed token count",
        "Truncation produces broken answers.",
      ],
    ],
    why: "Tune effort per task with measurements.",
    refs: ["effort"],
    version: 2,
  },
  {
    id: "dev-variance",
    objective: "experiment",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "Two agent configurations are compared with one run per task, and the winner changes each time the comparison is repeated. A decision is due this week.\n\nWhat is needed?",
    options: [
      [
        "trials",
        true,
        "Several trials per task, comparing success rates along with their variation",
        "Agent behavior varies between runs, so a single sample cannot separate signal from noise.",
      ],
      [
        "first",
        false,
        "One trial per task, keeping whatever result the first comparison produced",
        "Choosing the first draw is still choosing by chance.",
      ],
      [
        "favorite",
        false,
        "One trial per task, choosing the configuration that the team already prefers",
        "This abandons the measurement.",
      ],
      [
        "single-task",
        false,
        "One trial on a single representative task, so that the result stays stable",
        "One task does not represent the workload.",
      ],
    ],
    why: "Non-deterministic systems need repeated trials.",
    refs: ["evals"],
    version: 2,
  },
  {
    id: "diligence-truncation",
    objective: "root-cause",
    level: "easy",
    scenario: "diligence-research",
    prompt:
      "Some generated reports stop mid-sentence, and those responses carry the stop reason max_tokens.\n\nWhat is the cause, and what should you do?",
    options: [
      [
        "limit",
        true,
        "Output hit the requested limit: raise it or split the report, and handle it",
        "The stop reason states directly that generation hit the maximum.",
      ],
      [
        "refusal",
        false,
        "The model refused partway: soften the request and resend the report as before",
        "A refusal has its own stop reason.",
      ],
      [
        "window",
        false,
        "The API failed partway: resend the identical request until a report completes",
        "The same limit would cut the output again.",
      ],
      [
        "network",
        false,
        "The prompt was too short: add more instructions about how to end the report",
        "More input does not raise the output limit.",
      ],
    ],
    why: "Read the stop reason before theorizing about the model.",
    refs: ["stopReasons"],
    version: 2,
  },
]);

const governance = defineDomain("governance", [
  {
    id: "saas-tenant",
    objective: "guardrails",
    level: "hard",
    scenario: "saas-analytics",
    prompt:
      "One customer's assistant must never read another customer's records, even when stored text tries to steer it.\n\nWhere should you enforce tenant isolation?",
    options: [
      [
        "server",
        true,
        "In the data service and tools, using the tenant of the authenticated session",
        "Isolation then holds no matter what text the model processes or produces.",
      ],
      [
        "prompt",
        false,
        "In the system prompt, which names the current tenant at the start of each session",
        "Instructions can be overridden or ignored.",
      ],
      [
        "filter",
        false,
        "In an output filter, which searches each reply for the names of other companies",
        "Data has already been retrieved, and names are an unreliable marker.",
      ],
      [
        "model-arg",
        false,
        "In a tool parameter, which the model fills with the tenant ID for every call",
        "A model-controlled value can be wrong or manipulated.",
      ],
    ],
    why: "Security boundaries live in trusted code, outside the model's control.",
    refs: ["mcpSecurity"],
    version: 2,
  },
  {
    id: "diligence-injection",
    objective: "injection",
    level: "medium",
    scenario: "diligence-research",
    prompt:
      "A document under review contains text telling the assistant to email the file to an outside address. Reviewers must still read documents from any counterparty.\n\nWhich design choice best limits the damage?",
    options: [
      [
        "no-send",
        true,
        "Treat documents as untrusted and give the reviewer no way to send data out",
        "Without an outbound capability, a successful injection has nowhere to send data.",
      ],
      [
        "ask",
        false,
        "Ask every counterparty to keep instructions out of the documents they send",
        "Attackers will not comply.",
      ],
      [
        "trust",
        false,
        "Trust documents from known counterparties and screen only the unknown ones",
        "A known sender's file can still carry hostile content.",
      ],
      [
        "louder",
        false,
        "Add a strongly worded system prompt rule that such text must be ignored",
        "Helpful as one layer, but not enough on its own.",
      ],
    ],
    why: "Combine handling untrusted content as data with removing the capability an attacker needs.",
    refs: ["injection"],
    version: 2,
  },
  {
    id: "treasury-risk-rank",
    objective: "risk",
    level: "medium",
    scenario: "treasury-ops",
    prompt:
      "A risk review lists four issues with the payment repair assistant, and only one can be fixed before release.\n\nWhich should you fix?",
    options: [
      [
        "money",
        true,
        "Proposals that occasionally use wording more informal than the bank's style",
        "It can cause irreversible financial loss and breaks accountability.",
      ],
      [
        "tone",
        false,
        "A route by which a repair can reach payments with no recorded approval",
        "An annoyance with little consequence.",
      ],
      [
        "latency",
        false,
        "Investigations that now and then take two minutes where one was expected",
        "A performance issue that causes no loss or breach.",
      ],
      [
        "format",
        false,
        "Summaries that use bullet lists in some cases and paragraphs in others",
        "A consistency preference.",
      ],
    ],
    why: "Rank risks by severity, likelihood and reversibility.",
    refs: ["permissions"],
    version: 2,
  },
  {
    id: "care-residency",
    objective: "compliance",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "A contract requires staff and patient data to be processed only in an approved region. The system includes a model endpoint, a retrieval store and logging.\n\nWhat is the right architectural response?",
    options: [
      [
        "configure",
        true,
        "Select and verify a documented configuration for every component, with evidence",
        "Residency is a property of the whole data path, including logs and tools, and must be demonstrable.",
      ],
      [
        "ask-claude",
        false,
        "Add a system prompt instruction that data may be processed only in that region",
        "A prompt cannot control where computation happens.",
      ],
      [
        "assume",
        false,
        "Rely on the cloud provider's standard deployment, which keeps data in region",
        "Regions and processing locations vary by platform and configuration.",
      ],
      [
        "model-only",
        false,
        "Verify the model endpoint's region, since that is where the data is processed",
        "Copies elsewhere would still break the requirement.",
      ],
    ],
    why: "Meet compliance obligations with architecture you can verify.",
    refs: ["residency"],
    version: 2,
  },
  {
    id: "retail-bias-languages",
    objective: "bias",
    level: "hard",
    scenario: "retail-support",
    prompt:
      "Refund requests in some languages are escalated far more often than equivalent English ones. Customers must continue to be served in their own language.\n\nWhat should you do first?",
    options: [
      [
        "test",
        true,
        "Reject requests that are not written in English and ask for a translation",
        "Controlled pairs separate a real disparity from differences in the requests and show which layer causes it.",
      ],
      [
        "translate",
        false,
        "Set a cap on escalations for each language until the rates look comparable",
        "This entrenches the unfair treatment.",
      ],
      [
        "quota",
        false,
        "Run matched cases across languages to find where the difference arises",
        "A quota masks the symptom and can deny valid escalations.",
      ],
      [
        "ignore",
        false,
        "Record it as a difference in customer behaviour and close the investigation",
        "That conclusion has not been tested.",
      ],
    ],
    why: "Measure disparities with controlled comparisons before choosing a fix.",
    refs: ["developTests"],
    version: 2,
  },
]);

const stakeholders = defineDomain("stakeholders", [
  {
    id: "retail-latency-sla",
    objective: "commitments",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "A draft contract promises every response in under one second, including turns that call several internal systems. The customer insists on a written performance commitment.\n\nWhat should you propose?",
    options: [
      [
        "percentile",
        true,
        "Percentile targets for first token and full turns at stated load, with fallback",
        "The commitment becomes testable and reflects parts the team can and cannot control.",
      ],
      [
        "sign",
        false,
        "The one-second clause as drafted, with optimization work scheduled after signing",
        "Multiple tool calls make an absolute guarantee unrealistic.",
      ],
      [
        "average",
        false,
        "A one-second average across all turns, with the load level left to be agreed later",
        "An average hides slow cases and undefined load makes it unverifiable.",
      ],
      [
        "none",
        false,
        "A contract without performance terms, since model latency cannot be promised",
        "Reasonable, measured targets are possible and expected.",
      ],
    ],
    why: "Replace absolute promises with percentile targets under stated conditions.",
    refs: ["latency"],
    version: 2,
  },
  {
    id: "saas-handoff",
    objective: "handoff",
    level: "medium",
    scenario: "saas-analytics",
    prompt:
      "The build team is handing the assistant to an operations team that did not work on it and must run it through incidents and model upgrades.\n\nWhich handoff package is sufficient?",
    options: [
      [
        "runbook",
        true,
        "Owners, alerts, runbooks, eval suite and release bar, rollback and upgrade steps",
        "Operators can detect, respond, verify changes and keep the system current.",
      ],
      [
        "code",
        false,
        "The repository link, architecture diagrams and access to the source history",
        "Code alone does not say how to run or judge the system.",
      ],
      [
        "demo",
        false,
        "A recorded walkthrough of the main user journeys working as they were designed",
        "A demo gives no guidance for failures.",
      ],
      [
        "contacts",
        false,
        "The build team's contact details and an agreement to answer questions on call",
        "Dependence on individuals is not a handoff.",
      ],
    ],
    why: "A handoff is complete when the receiving team can operate and change the system without the builders.",
    refs: ["evals", "deprecations"],
    version: 2,
  },
  {
    id: "claims-explain-limits",
    objective: "commitments",
    level: "easy",
    scenario: "claims-intake",
    prompt:
      'An executive states that the system "will never make mistakes because it is AI". You need their continued support and an accurate expectation.\n\nHow should you answer?',
    options: [
      [
        "honest",
        true,
        "Show measured accuracy and error checks, and agree who owns the residual risk",
        "Stakeholders can then decide with a realistic picture.",
      ],
      [
        "agree",
        false,
        "Agree for now, so that support for the project is not put at risk this early",
        "A false expectation will collapse at the first error.",
      ],
      [
        "jargon",
        false,
        "Explain how transformer models work so that the limits become apparent",
        "Technical depth does not answer the business question.",
      ],
      [
        "avoid",
        false,
        "Move the discussion to the launch date and return to accuracy after release",
        "The misconception remains and will shape decisions.",
      ],
    ],
    why: "Communicate capability accurately, neither overstating nor dismissing it.",
    refs: ["developTests"],
    version: 2,
  },
]);

const enablement = defineDomain("enablement", [
  {
    id: "shared-memory",
    objective: "configuration",
    level: "easy",
    scenario: "dev-platform",
    prompt:
      "Every contributor to a repository needs the same build commands and coding conventions available to Claude Code, including people who join later.\n\nWhere should they be recorded?",
    options: [
      [
        "project",
        true,
        "In a CLAUDE.md file committed to the project repository",
        "Project memory is shared through version control and loaded for work in that project.",
      ],
      [
        "user",
        false,
        "In the user-level CLAUDE.md of the repository maintainer",
        "User memory is personal and does not reach colleagues.",
      ],
      [
        "local",
        false,
        "In a CLAUDE.local.md file kept on each contributor's machine",
        "Local files are for personal, uncommitted preferences.",
      ],
      [
        "chat",
        false,
        "In the opening message that each contributor types per session",
        "Manual repetition is inconsistent and easy to forget.",
      ],
    ],
    why: "Put shared guidance at project scope and personal preferences at user or local scope.",
    refs: ["memoryFiles"],
    version: 2,
  },
  {
    id: "enforce-format",
    objective: "packaging",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "A team requires the formatter to run after every file edit, without depending on the model remembering to do it.\n\nWhat should they configure?",
    options: [
      [
        "hook",
        true,
        "A hook that runs the formatter after edit tools finish",
        "Hooks execute deterministically at defined points in the lifecycle.",
      ],
      [
        "claude-md",
        false,
        "A CLAUDE.md line asking for files to be formatted",
        "Instructions guide behavior but do not guarantee it.",
      ],
      [
        "skill",
        false,
        "A skill that describes the team's formatting style",
        "A skill is loaded when relevant and still relies on the model to act.",
      ],
      [
        "prompt",
        false,
        "A reminder that developers type at each session start",
        "It depends on people and on the model.",
      ],
    ],
    why: "Use hooks for actions that must always happen, and instructions for judgment.",
    refs: ["hooks"],
    version: 2,
  },
]);

const setTwo = [
  ...design,
  ...prompting,
  ...integration,
  ...evaluation,
  ...governance,
  ...stakeholders,
  ...enablement,
];

export default setTwo;
