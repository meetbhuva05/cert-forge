import { commonFacts, starterBundle } from "../shared/starter";

export default starterBundle({
  certification: {
    id: "ccdv-f",
    slug: "claude-certified-developer-foundations",
    name: "Claude Certified Developer – Foundations",
    shortName: "Claude Developer Foundations",
    code: "CCDV-F",
    order: 3,
    focus: "the Messages API, agents, Claude Code, evaluation, context, security and MCP",
    summary:
      "Preparation for Anthropic's developer certification: building and integrating Claude applications with the API, tools, MCP and Claude Code.",
    overview: [
      "This certification validates that someone can build and integrate applications and agents on the Claude Developer Platform.",
      "Items are scenario-based and ask you to choose, diagnose or correct an implementation.",
    ],
    audience: ["Developers who build features or agents on Claude.", "No formal prerequisite."],
    questionTypes: ["single", "multiple"],
    examVersions: [
      {
        ...commonFacts,
        questionCount: 70,
        scoredCount: 60,
        format: "Scenario-based multiple-choice items; each item states how many responses to select",
        prerequisites: "None",
        fee: "USD 125",
        guideVersion: "1.1",
        guideEffective: "2026-12-07",
      },
    ],
    officialLinks: [],
  },
  pdf: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf",
  page: "https://anthropic-partners.skilljar.com/claude-certified-developer-foundations-certification",
  objectives: {
    runtime: "Architecture and runtime selection",
    patterns: "Agent pattern diagnosis",
    api: "Messages API mechanics",
    resilience: "Integration resilience",
    "cc-operation": "Claude Code operation",
    "cc-extension": "Claude Code customization and extension",
    evals: "Evaluation design",
    cost: "Cost diagnosis and optimization",
    tokens: "Generation mechanics and model options",
    context: "Context management for long-running sessions",
    structured: "Structured output and defensive parsing",
    injection: "Prompt injection and jailbreak defense",
    keys: "API key and credential handling",
    tooling: "Tool design and response shaping",
    mcp: "MCP server development and integration",
  },
  domains: [
    {
      id: "agents",
      name: "Agents and Workflows",
      weight: 17,
      summary: "Choosing between workflows and agents and diagnosing agent behavior.",
      items: [
        [
          "workflow-or-agent",
          "runtime",
          "easy",
          "An application always extracts fields, validates them and writes a record, in that order. Which design fits?",
          [
            "A fixed workflow in code that calls Claude for the extraction step.",
            "The sequence is known, so code gives predictability and a clear audit trail.",
          ],
          [
            [
              "An autonomous agent that decides the order of steps.",
              "Autonomy adds variability where none is needed.",
            ],
            ["Several subagents that vote on the order.", "There is nothing to decide about order."],
            ["A single prompt that asks Claude to write directly to the database.", "It removes validation."],
          ],
          "Use workflows for known paths and agents for open-ended ones.",
          ["agents"],
        ],
        [
          "loop-end",
          "patterns",
          "medium",
          "A custom agent loop stops as soon as a response contains any text, often before the requested tool has run. What should control the loop?",
          [
            "The stop reason: execute tools and continue while it is tool_use, and finish on end_turn.",
            "A response can contain text and tool requests together, so the stop reason is the reliable signal.",
          ],
          [
            ["A search of the text for words like 'done'.", "Natural-language matching is fragile."],
            ["A fixed number of two iterations.", "Tasks need different numbers of steps."],
            ["The length of the response text.", "Length is unrelated to completion."],
          ],
          "Drive agent loops from stop reasons, and add a safety cap only as a backstop.",
          ["stopReasons"],
        ],
      ],
    },
    {
      id: "integration",
      name: "Applications and Integration",
      weight: 20,
      summary: "Messages API behavior, configuration and resilient integration code.",
      items: [
        [
          "tool-result",
          "api",
          "medium",
          "Claude returns a tool_use block. What must the application do to continue the conversation?",
          [
            "Run the tool and send back a tool_result that references the tool use id, with the earlier messages.",
            "The API is stateless, and the result has to be matched to the request that asked for it.",
          ],
          [
            [
              "Send only the raw tool output as a new conversation.",
              "The model would lose the context and the request.",
            ],
            [
              "Wait; the API runs custom client tools itself.",
              "Client tools are executed by your application.",
            ],
            [
              "Put the output in the system prompt of an unrelated request.",
              "It is not linked to the tool call.",
            ],
          ],
          "Return results against the matching id and resend the history.",
          ["tools"],
        ],
        [
          "max-tokens",
          "api",
          "easy",
          "Generated JSON is sometimes cut off and fails to parse. The response stop reason is max_tokens. What is the correct handling?",
          [
            "Treat the output as incomplete and raise the output limit or reduce the requested content.",
            "The model hit the limit, so the document is not finished.",
          ],
          [
            ["Append closing braces and use it.", "This invents structure and can drop data."],
            ["Retry the same request unchanged.", "It is likely to be cut off again."],
            ["Treat it as a refusal.", "Refusals have a different stop reason."],
          ],
          "Check the stop reason before using output.",
          ["stopReasons"],
        ],
        [
          "stream-error",
          "resilience",
          "hard",
          "A streaming request returns HTTP 200, then an error event arrives partway through. What should the code do?",
          [
            "Handle the error event, discard or mark the partial response, and retry according to the error type.",
            "A successful initial status does not guarantee the stream completes.",
          ],
          [
            [
              "Ignore it because the status was 200.",
              "Users would get truncated answers presented as complete.",
            ],
            ["Treat every partial response as final.", "The message never reached its end event."],
            ["Retry only when the initial status is not 200.", "This misses errors that occur mid-stream."],
          ],
          "Streaming clients must handle error and terminal events.",
          ["streaming", "errors"],
        ],
      ],
    },
    {
      id: "claude-code",
      name: "Claude Code",
      weight: 8,
      summary: "Operating and extending Claude Code.",
      items: [
        [
          "continue",
          "cc-operation",
          "easy",
          "You closed Claude Code yesterday and want to carry on the most recent conversation in the same project directory. What should you run?",
          ["claude --continue", "It reopens the most recent conversation for the current directory."],
          [
            [
              "claude, then describe yesterday's work from memory.",
              "A new session does not load the earlier conversation.",
            ],
            ["claude -p with an empty prompt.", "Print mode runs a one-off task."],
            ["claude --worktree", "This creates an isolated working copy."],
          ],
          "Use session commands to carry context forward.",
          ["ccSessions"],
        ],
        [
          "hook-or-instruction",
          "cc-extension",
          "medium",
          "A repository must block edits to a generated folder every time, whatever the prompt says. Which mechanism fits?",
          [
            "A PreToolUse hook or a permission deny rule covering that path.",
            "Both are enforced by the tool rather than left to the model.",
          ],
          [
            ["A sentence in CLAUDE.md.", "Guidance is not enforcement."],
            ["A skill that explains the folder.", "A skill informs behavior when loaded."],
            ["A longer task prompt.", "It applies to one request and is still advisory."],
          ],
          "Enforce with hooks and permissions; guide with memory files and skills.",
          ["hooks", "permissions"],
        ],
      ],
    },
    {
      id: "testing",
      name: "Eval, Testing, and Debugging",
      weight: 10,
      summary: "Measuring quality and locating failures.",
      items: [
        [
          "golden-set",
          "evals",
          "easy",
          "Before changing a classification prompt, what should exist to judge the change?",
          [
            "A labeled set of representative and edge cases with a defined metric.",
            "It shows whether the change helps overall and what it breaks.",
          ],
          [
            ["One example that currently fails.", "Fixing one case can break others."],
            ["The developer's impression after a few tries.", "Impressions are not repeatable."],
            ["A longer prompt.", "Length is not a measure."],
          ],
          "Define success and test cases first.",
          ["developTests"],
        ],
      ],
    },
    {
      id: "models",
      name: "Model Selection and Optimization",
      weight: 12,
      summary: "Tokens, model options and cost drivers.",
      items: [
        [
          "count-tokens",
          "tokens",
          "easy",
          "An application must know the input size of a request before sending it, to stay within a budget. What should it use?",
          [
            "The token counting endpoint with the same messages, system prompt and tools.",
            "It returns the input token count for that request without generating a response.",
          ],
          [
            ["Count the characters and divide by ten.", "A rough guess can be badly wrong."],
            ["Send the request and read usage afterwards.", "That is too late to prevent it."],
            ["Count the words in the user message only.", "System prompt and tools also consume tokens."],
          ],
          "Measure, do not guess.",
          ["tokenCounting"],
        ],
        [
          "batch",
          "cost",
          "medium",
          "An application classifies a large backlog and results within a day are acceptable. Which change most directly lowers cost?",
          [
            "Use the Message Batches API.",
            "Asynchronous batch processing is priced lower and suits non-urgent work.",
          ],
          [
            ["Stream every response.", "Streaming changes delivery, not price."],
            ["Raise the effort level.", "That tends to increase tokens."],
            [
              "Send the requests one at a time with pauses.",
              "Spacing requests does not change the price per token.",
            ],
          ],
          "Use batch for large jobs that can wait.",
          ["batch"],
        ],
      ],
    },
    {
      id: "context",
      name: "Prompt and Context Engineering",
      weight: 15,
      summary: "Long sessions, structured output and grounding.",
      items: [
        [
          "schema",
          "structured",
          "medium",
          "Downstream code requires an object with specific fields. What is the most robust approach?",
          [
            "Use structured outputs with a schema, and still validate business rules and handle non-completion stop reasons.",
            "The schema constrains shape; values and incomplete responses still need checks.",
          ],
          [
            ["Ask politely for JSON and parse with a regular expression.", "Format can drift."],
            ["Trust any response that begins with a brace.", "That says nothing about validity."],
            ["Ask for a table and convert it by hand.", "Not suitable for automation."],
          ],
          "Constrain the format and verify the content.",
          ["structured", "stopReasons"],
        ],
        [
          "long-agent",
          "context",
          "medium",
          "A long agent session accumulates large old tool outputs and starts losing track of the goal. Which technique targets this?",
          [
            "Clear or compact stale tool results and keep the goal and decisions in a concise summary or memory.",
            "It removes low-value content while keeping what later steps need.",
          ],
          [
            ["Raise the output token limit.", "The problem is input context."],
            ["Repeat the goal in every tool description.", "It adds more tokens."],
            ["Remove all tools.", "The agent could no longer act."],
          ],
          "Manage what stays in context.",
          ["contextEditing", "compaction", "memory"],
        ],
      ],
    },
    {
      id: "security",
      name: "Security and Safety",
      weight: 8,
      summary: "Untrusted content and credential handling.",
      items: [
        [
          "browser-key",
          "keys",
          "easy",
          "A single-page web app calls the Claude API directly with a key embedded in its JavaScript. What is the right fix?",
          [
            "Call the API from a server you control, keep the key there and revoke the exposed one.",
            "Anything shipped to a browser can be read by users.",
          ],
          [
            ["Obfuscate the key in the bundle.", "It can still be extracted."],
            ["Store the key in localStorage.", "Users and scripts can read it."],
            ["Rename the variable.", "The value is still public."],
          ],
          "Secrets stay server-side and are rotated when exposed.",
          ["workspaces", "errors"],
        ],
      ],
    },
    {
      id: "tools",
      name: "Tools and MCP",
      weight: 10,
      summary: "Designing tools and integrating MCP servers.",
      items: [
        [
          "primitive",
          "mcp",
          "medium",
          "An MCP server should let users pick a ready-made 'incident report' template from a menu in their client. Which primitive is designed for this?",
          ["A prompt.", "Prompts are user-controlled templates that a person chooses to invoke."],
          [
            ["A tool.", "Tools are invoked by the model."],
            ["A resource.", "Resources provide data whose use the application controls."],
            ["A transport.", "A transport moves messages; it is not a feature."],
          ],
          "Choose the primitive by who decides to use it.",
          ["mcpConcepts"],
        ],
        [
          "tool-error",
          "tooling",
          "medium",
          "A tool cannot find the requested order. How should an MCP server report this so the model can recover?",
          [
            "Return a tool result marked isError with a message saying what failed and what to try.",
            "The model can read an execution error and adjust its next step.",
          ],
          [
            ["Return an empty success result.", "The model may conclude there is no order history at all."],
            ["Close the connection.", "Recovery becomes impossible."],
            ["Return an invented order.", "False data is worse than an error."],
          ],
          "Make errors informative and distinguishable from empty results.",
          ["mcpTools"],
        ],
      ],
    },
  ],
  guides: [
    {
      slug: "messages-api-essentials",
      title: "Messages API essentials: tool loops, stop reasons and streaming",
      description: "The request and response mechanics a CCDV-F candidate should be able to debug.",
      domainIds: ["integration", "agents"],
      intro: [
        "The API is stateless: each request carries the conversation it needs.",
        "Most integration bugs come from ignoring part of the response.",
      ],
      objectives: ["Write a correct tool loop.", "Handle each way a response can end."],
      sections: [
        {
          id: "loop",
          heading: "The tool loop",
          paragraphs: [
            "When the stop reason is tool_use, run the requested tools, append the assistant turn and a tool_result for each call, and send the conversation again.",
          ],
        },
        {
          id: "stops",
          heading: "Stop reasons to handle",
          bullets: [
            "end_turn: the reply is complete.",
            "tool_use: run tools and continue.",
            "max_tokens: the output was cut off.",
            "refusal: the request was declined.",
          ],
        },
        {
          id: "stream",
          heading: "Streaming",
          paragraphs: [
            "Events build the message incrementally. Handle error events, and only treat a message as complete when it ends normally.",
          ],
        },
      ],
      mistakes: [
        "Assuming the first content block is the only one.",
        "Retrying a truncated response without changing anything.",
      ],
      references: [
        {
          title: "Handling stop reasons",
          url: "https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons",
        },
        {
          title: "Streaming messages",
          url: "https://platform.claude.com/docs/en/build-with-claude/streaming",
        },
      ],
      related: [],
    },
  ],
});
