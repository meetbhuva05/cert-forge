import { defineDomain } from "./define";

const design = defineDomain("design", [
  {
    id: "claims-human-gate",
    objective: "delegation",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "Adjusters are asked to confirm every Claude recommendation, and after two weeks they approve almost all of them within seconds. What should the architect change?",
    options: [
      [
        "remind",
        false,
        "Send adjusters a reminder to read each recommendation carefully.",
        "A reminder does not change the workload that produces rubber-stamping.",
      ],
      [
        "target",
        true,
        "Route only high-value, irreversible or uncertain cases to adjusters, show the evidence behind each, and sample the rest for audit.",
        "Review effort goes where an error matters, with the evidence needed to judge it, and sampling still measures the automated path.",
      ],
      [
        "remove",
        false,
        "Remove the confirmation step because it approves nearly everything.",
        "A high approval rate from hurried review says nothing about correctness, and payments cannot be reversed.",
      ],
      [
        "second",
        false,
        "Add a second adjuster to confirm every recommendation.",
        "Doubling a superficial check doubles cost without making either review meaningful.",
      ],
    ],
    why: "A human checkpoint only controls risk when the reviewer has the time, context and reason to disagree.",
    refs: ["agents"],
  },
  {
    id: "claims-intake-workflow",
    objective: "pattern-selection",
    level: "easy",
    scenario: "claims-intake",
    prompt:
      "Claim submissions arrive as forms, repair estimates or free-text emails, and each kind needs different extraction instructions. Which pattern fits best?",
    options: [
      [
        "route",
        true,
        "Classify the submission type first, then route it to an extraction prompt written for that type.",
        "Routing separates distinct input categories so each prompt can be specific and tested on its own.",
      ],
      [
        "one",
        false,
        "Write one very long prompt covering every submission type.",
        "Instructions for one type interfere with the others and the prompt becomes hard to change safely.",
      ],
      [
        "agent",
        false,
        "Give an autonomous agent every tool and let it decide how to process each claim.",
        "The steps are known in advance, so open-ended autonomy adds cost and unpredictability.",
      ],
      [
        "vote",
        false,
        "Run the same generic prompt five times and take the majority answer.",
        "Voting repeats the same missing instructions and multiplies cost.",
      ],
    ],
    why: "Use the simplest workflow that matches the structure of the input: known categories call for routing.",
    refs: ["agents"],
  },
  {
    id: "retail-deterministic-limit",
    objective: "e2e-evaluation",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "In a design review, the only thing preventing a refund above the supervisor threshold is a sentence in the system prompt. How should this be assessed?",
    options: [
      [
        "fine",
        false,
        "Acceptable, because the instruction is clear and written in capital letters.",
        "Emphasis raises adherence but never makes it guaranteed.",
      ],
      [
        "gap",
        true,
        "A gap: the refund tool or the service behind it must enforce the limit and require approval above it.",
        "A business rule with financial consequences belongs in code that the model cannot talk its way past.",
      ],
      [
        "model",
        false,
        "A gap: switching to the largest model will make the instruction reliable.",
        "A stronger model still produces probabilistic behavior.",
      ],
      [
        "monitor",
        false,
        "Acceptable if refunds above the threshold are reviewed monthly.",
        "Detection weeks later does not prevent the payment.",
      ],
    ],
    why: "Evaluate an architecture by asking what happens when the model does the wrong thing. Hard limits need deterministic enforcement.",
    refs: ["permissions", "agents"],
  },
  {
    id: "diligence-parallel",
    objective: "orchestration",
    level: "medium",
    scenario: "diligence-research",
    prompt:
      "Reviewing each document set is independent work, and the single agent doing it in sequence is slow and fills its context. Which decomposition is best?",
    options: [
      [
        "workers",
        true,
        "An orchestrator assigns each independent set to a subagent with a clear brief and output format, then combines the structured findings.",
        "Independent work runs in parallel and each subagent keeps its own reading out of the orchestrator's context.",
      ],
      [
        "shared",
        false,
        "Several subagents that all read every document and discuss until they agree.",
        "Everyone reading everything multiplies tokens and keeps the context problem.",
      ],
      [
        "bigger",
        false,
        "Keep one agent and ask it to skim.",
        "Skimming trades completeness for speed in a task where missed clauses matter.",
      ],
      [
        "chain",
        false,
        "A fixed chain in which each agent passes its full transcript to the next.",
        "Passing transcripts along grows context at every hop and stays sequential.",
      ],
    ],
    why: "Parallel subagents help when subtasks are independent and can return compact results.",
    refs: ["subagents", "agents"],
  },
  {
    id: "logistics-surface-batch",
    objective: "surface-runtime",
    level: "easy",
    scenario: "logistics-migration",
    prompt:
      "A nightly job summarizes tens of thousands of shipment exception notes. Results are needed by the next morning and no tools are involved. Which surface fits?",
    options: [
      [
        "batch",
        true,
        "Submit the requests through the Message Batches API.",
        "The work is large, asynchronous and not latency-sensitive, which is what batch processing is for.",
      ],
      [
        "stream",
        false,
        "Call the Messages API with streaming for each note.",
        "Streaming improves perceived latency for a waiting user, and nobody is waiting.",
      ],
      [
        "agents",
        false,
        "Start a managed agent session for each note.",
        "An agent runtime adds overhead to a single-step transformation.",
      ],
      [
        "code",
        false,
        "Run Claude Code interactively over the folder of notes.",
        "An interactive coding tool is not a production data pipeline.",
      ],
    ],
    why: "Match the surface to the latency need and the shape of the work.",
    refs: ["batch"],
  },
  {
    id: "care-no-llm",
    objective: "value",
    level: "easy",
    scenario: "care-knowledge",
    prompt:
      "A stakeholder wants Claude to work out weight-based dose limits that the hospital's pharmacy system already computes exactly. What should the architect recommend?",
    options: [
      [
        "tool",
        true,
        "Fetch the figure from the pharmacy system through a tool and let Claude present it with the relevant protocol passage.",
        "The system of record supplies the number and Claude adds value where language is the problem.",
      ],
      [
        "compute",
        false,
        "Give Claude the dosing tables and ask it to calculate the limit.",
        "Re-deriving an authoritative value introduces avoidable error.",
      ],
      [
        "finetune",
        false,
        "Show Claude past orders so it can predict the usual limit.",
        "A prediction is not acceptable for an exact safety limit.",
      ],
      [
        "drop",
        false,
        "Reject the use of Claude for anything involving medication.",
        "Presenting protocol information is a reasonable use when facts come from a reliable source.",
      ],
    ],
    why: "Put deterministic computation in deterministic systems and use the model for interpretation and communication.",
    refs: ["agents"],
  },
  {
    id: "treasury-reversibility",
    objective: "delegation",
    level: "hard",
    scenario: "treasury-ops",
    prompt:
      "Which allocation of work is most appropriate for an agent that investigates failed payments and proposes repairs?",
    options: [
      [
        "split",
        true,
        "Claude gathers evidence and drafts the repair; an authorized analyst approves; the payment system executes the approved change.",
        "Investigation is delegated while authority over an irreversible financial action stays with a person.",
      ],
      [
        "auto-small",
        false,
        "Claude executes any repair it describes as low risk.",
        "Self-assessed risk is not a control over money movement.",
      ],
      [
        "manual",
        false,
        "Analysts investigate and Claude only formats their notes.",
        "This gives up most of the benefit, since investigation is read-only and safe to delegate.",
      ],
      [
        "after",
        false,
        "Claude executes repairs and analysts review a daily report.",
        "Review after execution cannot stop a wrong payment.",
      ],
    ],
    why: "Delegate by reversibility and accountability: read and propose freely, gate the action that cannot be undone.",
    refs: ["agents", "permissions"],
  },
]);

const prompting = defineDomain("prompting", [
  {
    id: "care-grounding",
    objective: "technique",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "Answers about clinical procedures sometimes include details that are not in the retrieved protocol text. Which change addresses this most directly?",
    options: [
      [
        "ground",
        true,
        "Require the answer to rest on quoted or cited passages and to say when the material does not cover the question.",
        "Grounding with citations and an explicit way to answer 'not covered' removes the pressure to fill gaps.",
      ],
      [
        "confident",
        false,
        "Ask Claude to answer more confidently.",
        "Confidence in tone does not add supporting evidence.",
      ],
      ["shorter", false, "Limit answers to two sentences.", "Short answers can still be unsupported."],
      [
        "temperature",
        false,
        "Ask the same question three times and show the longest answer.",
        "Length is unrelated to support in the source.",
      ],
    ],
    why: "Tie claims to sources and give the model a legitimate way to say the answer is not there.",
    refs: ["citations"],
  },
  {
    id: "diligence-long-docs",
    objective: "context-economics",
    level: "medium",
    scenario: "diligence-research",
    prompt:
      "A request includes several long contracts and one question. Which arrangement generally gives the best result?",
    options: [
      [
        "docs-first",
        true,
        "Put the documents first, each clearly delimited with its source, and the question after them.",
        "Long material first with the question at the end, and clear document boundaries, helps Claude use the right source.",
      ],
      [
        "question-first",
        false,
        "Put the question first and append the contracts with no separators.",
        "Undelimited text makes it hard to tell which contract a statement came from.",
      ],
      [
        "interleave",
        false,
        "Scatter the question's wording between the contracts.",
        "Repeating fragments of the question adds noise.",
      ],
      [
        "summaries",
        false,
        "Replace each contract with a one-line title.",
        "The model cannot answer from content it never receives.",
      ],
    ],
    why: "Structure long context so sources are identifiable and the task comes after the material.",
    refs: ["longContext"],
  },
  {
    id: "retail-examples",
    objective: "system-prompt",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "The agent now copies the wording of the single example conversation in the system prompt, even when the situation differs. What is the best revision?",
    options: [
      [
        "diverse",
        true,
        "Provide a few varied examples that are clearly marked as illustrations, and state the principle they share.",
        "Variety shows what should stay constant and what should change, so one example is not treated as a template.",
      ],
      [
        "delete-all",
        false,
        "Delete all guidance about tone and let the model decide.",
        "This removes the consistency the example was added to provide.",
      ],
      [
        "forbid",
        false,
        "Add an instruction that the example must never be imitated.",
        "Showing text while forbidding it sends a conflicting signal.",
      ],
      ["repeat", false, "Include the same example twice.", "Repetition strengthens the imitation."],
    ],
    why: "Examples are strong signals. Make them diverse and relevant so the model generalizes the right trait.",
    refs: ["promptPractices"],
  },
  {
    id: "dev-ttl",
    objective: "caching",
    level: "hard",
    scenario: "dev-platform",
    prompt:
      "A large shared instruction block is reused by developer requests that usually arrive 10 to 30 minutes apart. Cache reads are rare. Which change should be evaluated?",
    options: [
      [
        "hour",
        true,
        "Use the one-hour cache lifetime for the stable block and compare write cost with the reads gained.",
        "Gaps longer than the default five-minute lifetime expire the entry; a longer lifetime can pay off despite costlier writes.",
      ],
      [
        "more-breakpoints",
        false,
        "Add more breakpoints inside the same block.",
        "Extra breakpoints do not extend how long an entry lives.",
      ],
      [
        "timestamp",
        false,
        "Add the current time to the block so it stays fresh.",
        "A changing prefix prevents any cache hit.",
      ],
      [
        "compress",
        false,
        "Remove whitespace from the block.",
        "Slightly fewer tokens does nothing about expiry.",
      ],
    ],
    why: "Choose cache lifetime from the real gap between requests and confirm with usage data.",
    refs: ["caching"],
  },
]);

const integration = defineDomain("integration", [
  {
    id: "retail-tool-payload",
    objective: "connection",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "An order tool returns the complete internal record, about two hundred fields, and long conversations now fill the context quickly. What should change?",
    options: [
      [
        "shape",
        true,
        "Have the tool return only the fields the agent needs, with a way to request more detail.",
        "Smaller, relevant results save context and make the important values easier to use.",
      ],
      [
        "instruct",
        false,
        "Tell Claude to ignore the fields it does not need.",
        "The fields still occupy context on every later turn.",
      ],
      [
        "window",
        false,
        "Move to a model with a larger context window and keep the output.",
        "This delays the problem and keeps paying for unused data.",
      ],
      [
        "truncate",
        false,
        "Cut every tool result after the first thousand characters.",
        "Blind truncation can remove the value the agent was looking for.",
      ],
    ],
    why: "Design tool output for the model that reads it, not for the database that produced it.",
    refs: ["tools", "contextEditing"],
  },
  {
    id: "saas-remote-mcp",
    objective: "connection",
    level: "easy",
    scenario: "saas-analytics",
    prompt:
      "An MCP server must be used by many customers' clients over the network and needs per-user authorization. Which transport fits?",
    options: [
      [
        "http",
        true,
        "Streamable HTTP, with the authorization flow defined for HTTP transports.",
        "A remote, multi-user server needs a network transport and token-based authorization.",
      ],
      [
        "stdio",
        false,
        "stdio, launching the server as a subprocess of each customer's client.",
        "stdio suits local servers started by the client, not a shared hosted service.",
      ],
      [
        "files",
        false,
        "Exchange requests as files in a shared folder.",
        "This is not an MCP transport and gives no authorization model.",
      ],
      [
        "email",
        false,
        "Send tool calls by email to a service desk.",
        "This cannot serve interactive tool use.",
      ],
    ],
    why: "Use stdio for local processes and Streamable HTTP for remote services.",
    refs: ["mcpTransports", "mcpAuth"],
  },
  {
    id: "claims-idempotency",
    objective: "reliability",
    level: "hard",
    scenario: "claims-intake",
    prompt:
      "A network timeout occurs after the agent asks the claims system to create a record, and it is unknown whether the record was created. What design handles this safely?",
    options: [
      [
        "idempotent",
        true,
        "Send a stable idempotency key with the write so a retry cannot create a second record.",
        "The receiving system can recognize the repeat, which makes retrying safe.",
      ],
      [
        "retry-blind",
        false,
        "Retry immediately until a success response arrives.",
        "Each attempt may create another record.",
      ],
      [
        "ask-model",
        false,
        "Ask Claude whether it thinks the record was created.",
        "The model has no knowledge of what happened on the other system.",
      ],
      ["ignore", false, "Assume it succeeded and continue.", "A missing record would go unnoticed."],
    ],
    why: "Side effects need idempotency in code; the model cannot resolve an unknown outcome.",
    refs: ["errors"],
  },
  {
    id: "care-hybrid",
    objective: "retrieval",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "Semantic search misses passages when staff quote an exact protocol code. Which retrieval change is most appropriate?",
    options: [
      [
        "hybrid",
        true,
        "Combine lexical matching such as BM25 with embedding search and rank the merged results.",
        "Lexical search catches exact identifiers that embeddings can blur.",
      ],
      [
        "bigger-chunks",
        false,
        "Make every chunk a whole manual.",
        "Huge chunks dilute relevance and fill the context.",
      ],
      [
        "more-temperature",
        false,
        "Ask Claude to guess the passage from the code.",
        "Guessing is not retrieval.",
      ],
      [
        "remove-codes",
        false,
        "Strip codes from queries before searching.",
        "This discards the most precise signal the user gave.",
      ],
    ],
    why: "Exact identifiers and meaning are different signals; hybrid retrieval uses both.",
    refs: ["retrieval"],
  },
  {
    id: "dev-context-tools",
    objective: "discovery",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "Developers connect many MCP servers and tool definitions now take a large share of every request before any work starts. What should be introduced?",
    options: [
      [
        "search",
        true,
        "Load tool definitions on demand through tool search, keeping only the frequent ones loaded.",
        "Deferred loading reduces fixed context and can help tool selection when the catalog is large.",
      ],
      [
        "window",
        false,
        "Accept the cost because the context window is large.",
        "The definitions cost tokens on every call and compete for attention.",
      ],
      [
        "rename",
        false,
        "Shorten every tool name to two characters.",
        "Cryptic names harm selection and save very little.",
      ],
      [
        "all-in-prompt",
        false,
        "Copy the tool documentation into the system prompt as well.",
        "This duplicates the content that is already too large.",
      ],
    ],
    why: "Discover capabilities progressively when the catalog outgrows what every request needs.",
    refs: ["toolSearch"],
  },
  {
    id: "saas-overload",
    objective: "reliability",
    level: "easy",
    scenario: "saas-analytics",
    prompt:
      "During a reporting-day traffic spike some API calls fail with status 429 and others with 529. How should the client respond?",
    options: [
      [
        "backoff",
        true,
        "Retry with exponential backoff and jitter, honor the retry-after header, and degrade gracefully if the failures persist.",
        "Both conditions are transient: one is a rate limit and the other is overload.",
      ],
      [
        "tight",
        false,
        "Retry at once in a tight loop.",
        "Immediate retries add load and prolong the problem.",
      ],
      [
        "never",
        false,
        "Treat both as permanent and never retry.",
        "Users see failures that a short wait would have resolved.",
      ],
      [
        "prompt",
        false,
        "Shorten the system prompt and send the same request instantly.",
        "A smaller prompt does not remove the need to back off.",
      ],
    ],
    why: "Classify errors, back off on transient ones and have a fallback experience.",
    refs: ["errors", "rateLimits"],
  },
  {
    id: "treasury-audit",
    objective: "monitoring",
    level: "medium",
    scenario: "treasury-ops",
    prompt:
      "An auditor asks how a specific repair proposal was produced. Current logs hold only the final proposal text. What must be added?",
    options: [
      [
        "trace",
        true,
        "A correlated trace of the model version, instructions version, tool calls and results, proposal and approving person, with sensitive fields protected.",
        "The chain of evidence can then be reconstructed for that one case.",
      ],
      [
        "explain",
        false,
        "Ask Claude afterwards to explain why it made the proposal.",
        "A later explanation is a new generation, not a record of what happened.",
      ],
      ["totals", false, "Daily counts of proposals.", "Aggregates cannot answer a question about one case."],
      [
        "screenshots",
        false,
        "Analysts take screenshots when they remember.",
        "Manual and partial capture is not an audit trail.",
      ],
    ],
    why: "Instrument the whole loop so individual decisions can be reconstructed.",
    refs: ["agentSdk", "evals"],
  },
  {
    id: "dev-secrets",
    objective: "authz",
    level: "easy",
    scenario: "dev-platform",
    prompt:
      "A shared project configuration for an MCP server contains a developer's access token in plain text. What is the best correction?",
    options: [
      [
        "env",
        true,
        "Reference an environment variable in the shared file, revoke the exposed token and issue individual credentials.",
        "The configuration stays shareable without carrying a secret, and the leaked value stops working.",
      ],
      [
        "private",
        false,
        "Keep the token and make the repository private.",
        "Everyone with access still shares one identity, and history keeps the secret.",
      ],
      ["encode", false, "Base64-encode the token in the file.", "Encoding is not protection."],
      [
        "comment",
        false,
        "Add a comment asking people not to copy the token.",
        "A comment does not restrict use.",
      ],
    ],
    why: "Secrets do not belong in shared configuration. Rotate anything that was exposed.",
    refs: ["mcpConfig", "mcpSecurity"],
  },
]);

const evaluation = defineDomain("evaluation", [
  {
    id: "claims-field-metrics",
    objective: "derive-evals",
    level: "medium",
    scenario: "claims-intake",
    prompt:
      "Overall extraction accuracy is 97%, yet adjusters report frequent errors in handwritten repair estimates. What should the evaluation do next?",
    options: [
      [
        "slice",
        true,
        "Report accuracy per field and per document type on a set that represents each, with targets per slice.",
        "An aggregate can hide a weak slice; splitting it shows where the errors are.",
      ],
      [
        "raise",
        false,
        "Raise the overall target to 98%.",
        "A higher aggregate can be met while the weak slice stays poor.",
      ],
      [
        "drop",
        false,
        "Remove handwritten estimates from the test set.",
        "This hides the failure instead of measuring it.",
      ],
      [
        "survey",
        false,
        "Replace measurement with a satisfaction survey.",
        "Opinions do not localize extraction errors.",
      ],
    ],
    why: "Evaluate the slices that matter to the business process, not only the average.",
    refs: ["developTests"],
  },
  {
    id: "retail-regression",
    objective: "coverage",
    level: "easy",
    scenario: "retail-support",
    prompt:
      "A prompt edit fixed one complaint and quietly broke address changes. What practice would have caught it?",
    options: [
      [
        "suite",
        true,
        "Run a regression suite covering every supported task before releasing any prompt change.",
        "A fixed set of representative cases exposes side effects of a local edit.",
      ],
      [
        "one-case",
        false,
        "Test only the complaint that prompted the edit.",
        "That is what allowed the other behavior to break.",
      ],
      [
        "live",
        false,
        "Release to everyone and watch for new complaints.",
        "Customers become the test suite.",
      ],
      ["freeze", false, "Never edit the prompt again.", "Prompts need to change as policies change."],
    ],
    why: "Treat prompts like code: change them behind regression tests.",
    refs: ["developTests", "evals"],
  },
  {
    id: "saas-outcome",
    objective: "coverage",
    level: "hard",
    scenario: "saas-analytics",
    prompt:
      "An agent's transcript says it scheduled the customer's report, and the grader that reads the transcript marks the task as passed. Users report nothing changed. How should the evaluation be fixed?",
    options: [
      [
        "state",
        true,
        "Grade the resulting state of the system, for example by checking the scheduled-report record, in addition to the transcript.",
        "What matters is the outcome in the environment, not the agent's description of it.",
      ],
      ["ask", false, "Ask the agent to confirm that it succeeded.", "Another claim is not evidence."],
      [
        "keywords",
        false,
        "Require the word 'scheduled' in the final message.",
        "Wording is what already misled the grader.",
      ],
      [
        "longer",
        false,
        "Score longer transcripts higher.",
        "Length says nothing about whether the change happened.",
      ],
    ],
    why: "Agent evaluations should verify outcomes, not only what the agent says it did.",
    refs: ["evals"],
  },
  {
    id: "care-effort",
    objective: "cost-latency",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "Simple routing questions are answered with the highest effort setting, making them slow and expensive. What is the sound way to change it?",
    options: [
      [
        "measure",
        true,
        "Run the routing test set at lower effort levels and adopt the lowest one that still meets the quality bar.",
        "Effort trades thoroughness for tokens and latency, and the test set shows where quality holds.",
      ],
      [
        "remove-eval",
        false,
        "Lower the setting everywhere and skip testing to save time.",
        "Harder tasks may degrade without anyone noticing.",
      ],
      [
        "keep",
        false,
        "Keep the highest setting for every task to be safe.",
        "Paying for depth that a task does not need wastes money and time.",
      ],
      [
        "truncate",
        false,
        "Cut responses off after a fixed number of tokens.",
        "Truncation produces broken answers.",
      ],
    ],
    why: "Tune effort per task with measurements.",
    refs: ["effort"],
  },
  {
    id: "dev-variance",
    objective: "experiment",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "Two agent configurations are compared with one run of each task; the winner changes every time the comparison is repeated. What is needed?",
    options: [
      [
        "trials",
        true,
        "Run several trials per task and compare success rates with their variation before deciding.",
        "Agent behavior varies between runs, so a single sample cannot separate signal from noise.",
      ],
      [
        "first",
        false,
        "Keep the result of the first comparison.",
        "Choosing the first draw is still choosing by chance.",
      ],
      ["favorite", false, "Pick the configuration the team prefers.", "This abandons the measurement."],
      [
        "single-task",
        false,
        "Compare on only one task so results are stable.",
        "One task does not represent the workload.",
      ],
    ],
    why: "Non-deterministic systems need repeated trials.",
    refs: ["evals"],
  },
  {
    id: "diligence-truncation",
    objective: "root-cause",
    level: "easy",
    scenario: "diligence-research",
    prompt:
      "Some generated reports stop mid-sentence. The response shows a stop reason of max_tokens. What is the cause and fix?",
    options: [
      [
        "limit",
        true,
        "Output reached the requested token limit; raise the limit or split the report, and handle this stop reason explicitly.",
        "The stop reason states directly that generation hit the maximum.",
      ],
      [
        "refusal",
        false,
        "Claude refused; rewrite the request to be less sensitive.",
        "A refusal has its own stop reason.",
      ],
      [
        "window",
        false,
        "The API is down; retry the identical request.",
        "The same limit would cut the output again.",
      ],
      [
        "network",
        false,
        "The prompt is too short; add more instructions.",
        "More input does not raise the output limit.",
      ],
    ],
    why: "Read the stop reason before theorizing about the model.",
    refs: ["stopReasons"],
  },
]);

const governance = defineDomain("governance", [
  {
    id: "saas-tenant",
    objective: "guardrails",
    level: "hard",
    scenario: "saas-analytics",
    prompt:
      "Where must tenant isolation be enforced so that one customer's assistant can never read another customer's records?",
    options: [
      [
        "server",
        true,
        "In the data service and tools, which derive the tenant from the authenticated session and ignore any tenant value the model supplies.",
        "Isolation then holds no matter what text the model processes or produces.",
      ],
      [
        "prompt",
        false,
        "In the system prompt, with the current tenant name.",
        "Instructions can be overridden or ignored.",
      ],
      [
        "filter",
        false,
        "In an output filter that looks for other company names.",
        "Data has already been retrieved, and names are an unreliable marker.",
      ],
      [
        "model-arg",
        false,
        "In a tool parameter that Claude fills with the tenant id.",
        "A model-controlled value can be wrong or manipulated.",
      ],
    ],
    why: "Security boundaries live in trusted code, outside the model's control.",
    refs: ["mcpSecurity"],
  },
  {
    id: "diligence-injection",
    objective: "injection",
    level: "medium",
    scenario: "diligence-research",
    prompt:
      "A document under review contains text telling the assistant to email the file to an outside address. Which design choice best limits the damage from such content?",
    options: [
      [
        "no-send",
        true,
        "Treat document text as untrusted data and give the reviewing agent no tool that can send information outside.",
        "Without an outbound capability, a successful injection has nowhere to send data.",
      ],
      ["ask", false, "Ask document authors not to include instructions.", "Attackers will not comply."],
      [
        "trust",
        false,
        "Trust documents that came from a known counterparty.",
        "A known sender's file can still carry hostile content.",
      ],
      [
        "louder",
        false,
        "Rely on a system prompt saying to ignore such text.",
        "Helpful as one layer, but not enough on its own.",
      ],
    ],
    why: "Combine handling untrusted content as data with removing the capability an attacker needs.",
    refs: ["injection"],
  },
  {
    id: "treasury-risk-rank",
    objective: "risk",
    level: "medium",
    scenario: "treasury-ops",
    prompt: "Which risk should be addressed first?",
    options: [
      [
        "money",
        true,
        "A path that lets a proposed repair reach the payment system without recorded approval.",
        "It can cause irreversible financial loss and breaks accountability.",
      ],
      [
        "tone",
        false,
        "Proposals occasionally use informal wording.",
        "An annoyance with little consequence.",
      ],
      [
        "latency",
        false,
        "Investigations sometimes take two minutes instead of one.",
        "A performance issue that causes no loss or breach.",
      ],
      [
        "format",
        false,
        "Some summaries use bullet lists and others paragraphs.",
        "A consistency preference.",
      ],
    ],
    why: "Rank risks by severity, likelihood and reversibility.",
    refs: ["permissions"],
  },
  {
    id: "care-residency",
    objective: "compliance",
    level: "medium",
    scenario: "care-knowledge",
    prompt:
      "A contract requires that staff and patient data be processed only in an approved region. What is the right architectural response?",
    options: [
      [
        "configure",
        true,
        "Choose a deployment route and settings documented to meet the requirement, verify them for every component that sees the data, and record the evidence.",
        "Residency is a property of the whole data path, including logs and tools, and must be demonstrable.",
      ],
      [
        "ask-claude",
        false,
        "Instruct Claude to process data only in that region.",
        "A prompt cannot control where computation happens.",
      ],
      [
        "assume",
        false,
        "Assume any cloud deployment meets it.",
        "Regions and processing locations vary by platform and configuration.",
      ],
      [
        "model-only",
        false,
        "Check the model endpoint and ignore logging and retrieval stores.",
        "Copies elsewhere would still break the requirement.",
      ],
    ],
    why: "Meet compliance obligations with architecture you can verify.",
    refs: ["residency"],
  },
  {
    id: "retail-bias-languages",
    objective: "bias",
    level: "hard",
    scenario: "retail-support",
    prompt:
      "Refund requests written in some languages are escalated far more often than equivalent English ones. What is the best first step?",
    options: [
      [
        "test",
        true,
        "Build matched test cases across languages to locate the difference in policy text, retrieval, tools or model output.",
        "Controlled pairs separate a real disparity from differences in the requests and show which layer causes it.",
      ],
      [
        "translate",
        false,
        "Reject requests that are not in English.",
        "This entrenches the unfair treatment.",
      ],
      [
        "quota",
        false,
        "Cap escalations per language.",
        "A quota masks the symptom and can deny valid escalations.",
      ],
      [
        "ignore",
        false,
        "Attribute it to customer behavior and close the issue.",
        "That conclusion has not been tested.",
      ],
    ],
    why: "Measure disparities with controlled comparisons before choosing a fix.",
    refs: ["developTests"],
  },
]);

const stakeholders = defineDomain("stakeholders", [
  {
    id: "retail-latency-sla",
    objective: "commitments",
    level: "medium",
    scenario: "retail-support",
    prompt:
      "A contract draft promises every response in under one second, including turns that call several internal systems. What should the architect propose?",
    options: [
      [
        "percentile",
        true,
        "Measured targets for time to first token and for completed turns at stated percentiles and loads, with defined fallback behavior.",
        "The commitment becomes testable and reflects parts the team can and cannot control.",
      ],
      [
        "sign",
        false,
        "Sign it and optimize later.",
        "Multiple tool calls make an absolute guarantee unrealistic.",
      ],
      [
        "average",
        false,
        "Promise a one-second average with no definition of load.",
        "An average hides slow cases and undefined load makes it unverifiable.",
      ],
      [
        "none",
        false,
        "Refuse any performance commitment.",
        "Reasonable, measured targets are possible and expected.",
      ],
    ],
    why: "Replace absolute promises with percentile targets under stated conditions.",
    refs: ["latency"],
  },
  {
    id: "saas-handoff",
    objective: "handoff",
    level: "medium",
    scenario: "saas-analytics",
    prompt: "The build team is handing the assistant to an operations team. Which package is most complete?",
    options: [
      [
        "runbook",
        true,
        "Owners, dashboards and alert thresholds, runbooks for likely failures, the evaluation suite with release criteria, rollback steps and model upgrade procedure.",
        "Operators can detect, respond, verify changes and keep the system current.",
      ],
      [
        "code",
        false,
        "The source repository link.",
        "Code alone does not say how to run or judge the system.",
      ],
      [
        "demo",
        false,
        "A recorded demonstration of the happy path.",
        "A demo gives no guidance for failures.",
      ],
      ["contacts", false, "The build team's phone numbers.", "Dependence on individuals is not a handoff."],
    ],
    why: "A handoff is complete when the receiving team can operate and change the system without the builders.",
    refs: ["evals", "deprecations"],
  },
  {
    id: "claims-explain-limits",
    objective: "commitments",
    level: "easy",
    scenario: "claims-intake",
    prompt:
      "An executive says the system 'will never make mistakes because it is AI'. How should the architect answer?",
    options: [
      [
        "honest",
        true,
        "Explain that errors are expected, show measured accuracy and the checks that catch failures, and agree who owns residual risk.",
        "Stakeholders can then decide with a realistic picture.",
      ],
      [
        "agree",
        false,
        "Agree, to protect support for the project.",
        "A false expectation will collapse at the first error.",
      ],
      [
        "jargon",
        false,
        "Give a lecture on transformer internals.",
        "Technical depth does not answer the business question.",
      ],
      [
        "avoid",
        false,
        "Change the subject to the launch date.",
        "The misconception remains and will shape decisions.",
      ],
    ],
    why: "Communicate capability accurately, neither overstating nor dismissing it.",
    refs: ["developTests"],
  },
]);

const enablement = defineDomain("enablement", [
  {
    id: "shared-memory",
    objective: "configuration",
    level: "easy",
    scenario: "dev-platform",
    prompt:
      "Where should build commands and coding conventions that every contributor to a repository needs be recorded for Claude Code?",
    options: [
      [
        "project",
        true,
        "In a project CLAUDE.md committed to the repository.",
        "Project memory is shared through version control and loaded for work in that project.",
      ],
      [
        "user",
        false,
        "In one developer's user-level CLAUDE.md.",
        "User memory is personal and does not reach colleagues.",
      ],
      [
        "local",
        false,
        "In CLAUDE.local.md on each machine.",
        "Local files are for personal, uncommitted preferences.",
      ],
      [
        "chat",
        false,
        "In the first message of each session.",
        "Manual repetition is inconsistent and easy to forget.",
      ],
    ],
    why: "Put shared guidance at project scope and personal preferences at user or local scope.",
    refs: ["memoryFiles"],
  },
  {
    id: "enforce-format",
    objective: "packaging",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "A team requires that the formatter runs after every file edit, without depending on the model remembering. What should they configure?",
    options: [
      [
        "hook",
        true,
        "A hook that runs the formatter after edit tools complete.",
        "Hooks execute deterministically at defined points in the lifecycle.",
      ],
      [
        "claude-md",
        false,
        "A line in CLAUDE.md asking Claude to format files.",
        "Instructions guide behavior but do not guarantee it.",
      ],
      [
        "skill",
        false,
        "A skill describing the formatting style.",
        "A skill is loaded when relevant and still relies on the model to act.",
      ],
      [
        "prompt",
        false,
        "A reminder typed at the start of each session.",
        "It depends on people and on the model.",
      ],
    ],
    why: "Use hooks for actions that must always happen, and instructions for judgment.",
    refs: ["hooks"],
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
