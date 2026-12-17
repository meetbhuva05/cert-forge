import { commonFacts, starterBundle } from "../shared/starter";

export default starterBundle({
  certification: {
    id: "ccar-f",
    slug: "claude-certified-architect-foundations",
    name: "Claude Certified Architect – Foundations",
    shortName: "Claude Architect Foundations",
    code: "CCAR-F",
    order: 5,
    focus: "agentic architecture, tool and MCP design, Claude Code, structured output and context management",
    summary:
      "Preparation for Anthropic's foundation architect certification: agent orchestration, tools, Claude Code workflows, structured output and reliability.",
    overview: [
      "This certification validates practical architecture decisions with the Agent SDK, Claude Code, the API and MCP.",
      "The guide describes a scenario-based exam that draws four scenarios from a bank of six.",
    ],
    audience: ["Solution architects and developers designing Claude-based agents and workflows."],
    questionTypes: ["single", "multiple"],
    examVersions: [
      {
        ...commonFacts,
        questionCount: 60,
        format: "Multiple-choice and multiple-response items built around 4 of 6 scenarios",
        prerequisites: "See the official guide",
        fee: "USD 125",
        guideVersion: "1.1",
        guideEffective: "2026-11",
      },
    ],
    officialLinks: [],
  },
  pdf: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf",
  page: "https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification",
  objectives: {
    loops: "Agentic loops",
    subagents: "Subagent invocation and context passing",
    enforcement: "Enforcement and handoff patterns",
    errors: "Structured error responses",
    choice: "Tool distribution and tool choice",
    mcp: "MCP server integration",
    memory: "CLAUDE.md hierarchy and rules",
    commands: "Skills and slash commands",
    ci: "Claude Code in CI/CD",
    criteria: "Explicit criteria",
    schema: "Structured output with schemas",
    "long-context": "Preserving critical information",
    provenance: "Information provenance",
  },
  domains: [
    {
      id: "agentic",
      name: "Agentic Architecture & Orchestration",
      weight: 27,
      summary: "Loops, subagents, enforcement and decomposition.",
      items: [
        [
          "parallel-spawn",
          "subagents",
          "medium",
          "A coordinator launches three independent research subagents one per turn and the run is slow. What should change?",
          [
            "Have the coordinator issue all three subagent calls in the same response.",
            "Independent subagents can then run at the same time.",
          ],
          [
            ["Merge the three topics into one subagent.", "It loses isolation and stays sequential."],
            [
              "Shorten each subagent's brief to one word.",
              "Quality falls and the calls are still sequential.",
            ],
            [
              "Let the subagents call each other.",
              "It adds coupling and hides the flow from the coordinator.",
            ],
          ],
          "Spawn independent work together.",
          ["subagents"],
        ],
        [
          "handoff",
          "enforcement",
          "easy",
          "An agent escalates to a human who cannot see the conversation. What should the handoff contain?",
          [
            "A structured summary of who is affected, what was found, what was done and the recommended next action.",
            "The person can act without asking the customer to start again.",
          ],
          [
            ["The single word 'escalate'.", "It carries no information."],
            ["A link nobody has access to.", "The person still cannot see anything."],
            ["Only the last message.", "It omits the findings and actions."],
          ],
          "Design handoffs for a reader with no prior context.",
          ["agentSdk"],
        ],
        [
          "iteration-cap",
          "loops",
          "easy",
          "What should be the primary signal that an agentic loop has finished its work?",
          [
            "A response whose stop reason is end_turn.",
            "It indicates the model has no further tool request and has completed its turn.",
          ],
          [
            ["Reaching ten iterations.", "A cap is a safety net, not evidence of completion."],
            ["The presence of any text block.", "Text can accompany tool requests."],
            ["A pause of a few seconds.", "Timing says nothing about the task."],
          ],
          "Terminate on the stop reason.",
          ["stopReasons"],
        ],
      ],
    },
    {
      id: "tools",
      name: "Tool Design & MCP Integration",
      weight: 18,
      summary: "Errors, tool choice and MCP configuration.",
      items: [
        [
          "force-tool",
          "choice",
          "medium",
          "A step must always return data through a specific extraction tool. How should the request be configured?",
          [
            "Set tool_choice to type tool with that tool's name.",
            "This requires Claude to call the named tool.",
          ],
          [
            ["Set tool_choice to auto.", "Claude may answer in text instead."],
            ["Set tool_choice to none.", "No tool can be called."],
            ["List the tool twice.", "It does not control selection."],
          ],
          "Use tool_choice when the call itself is mandatory.",
          ["tools"],
        ],
        [
          "error-category",
          "errors",
          "medium",
          "An MCP tool returns 'Operation failed' for timeouts, invalid input and permission problems alike. What improves recovery?",
          [
            "Return an error result that states the category, whether retrying makes sense and what to change.",
            "The agent can choose between retrying, correcting input and escalating.",
          ],
          [
            ["Return success with an empty list.", "The agent cannot tell failure from no data."],
            ["Retry every failure indefinitely.", "Invalid input and permissions will never succeed."],
            ["Remove error messages to save tokens.", "The agent loses what it needs to respond."],
          ],
          "Errors should be actionable.",
          ["mcpTools"],
        ],
      ],
    },
    {
      id: "claude-code",
      name: "Claude Code Configuration & Workflows",
      weight: 20,
      summary: "Memory files, rules, skills and CI.",
      items: [
        [
          "personal-override",
          "memory",
          "easy",
          "One developer wants Claude to use their own local test database address in this repository, without affecting teammates. Where should that note go?",
          [
            "In CLAUDE.local.md at the project root, kept out of version control.",
            "It applies to this project for this person only.",
          ],
          [
            ["In the committed project CLAUDE.md.", "Everyone would receive one developer's address."],
            ["In a managed policy file.", "That is for organization-wide policy."],
            ["In a code comment.", "It would be shared and is not a memory file."],
          ],
          "Match the file to who should receive the guidance.",
          ["memoryFiles"],
        ],
        [
          "verbose-skill",
          "commands",
          "hard",
          "A skill that explores the codebase floods the main conversation with intermediate output. What should be configured?",
          [
            "Set context: fork in the skill's frontmatter.",
            "The skill runs in a separate subagent context, keeping its working output out of the main conversation.",
          ],
          [
            ["Rename the skill.", "The output still enters the conversation."],
            [
              "Move the instructions into CLAUDE.md.",
              "They would load every time and still run in the main context.",
            ],
            ["Raise the output token limit.", "It allows even more output."],
          ],
          "Isolate noisy work from the main context.",
          ["slashSkills"],
        ],
        [
          "ci-schema",
          "ci",
          "medium",
          "A pipeline needs review findings as data that matches a fixed shape so it can post comments. What should the job use?",
          [
            "Print mode with --output-format json and a --json-schema describing the findings.",
            "The job gets structured output it can parse reliably.",
          ],
          [
            ["Plain text output parsed by line breaks.", "Free text varies."],
            ["An interactive session.", "CI has no one to interact."],
            ["A screenshot of the terminal.", "Not machine-readable data."],
          ],
          "Ask for a schema when software consumes the result.",
          ["headless"],
        ],
      ],
    },
    {
      id: "prompting",
      name: "Prompt Engineering & Structured Output",
      weight: 20,
      summary: "Precise criteria and schema design.",
      items: [
        [
          "criteria",
          "criteria",
          "medium",
          "An automated reviewer reports many trivial findings and developers ignore it. What change raises precision?",
          [
            "Define which issues to report and which to skip, with concrete examples of each.",
            "Explicit categories are testable and reduce noise.",
          ],
          [
            ["Tell it to be conservative.", "A vague instruction does not define the boundary."],
            [
              "Ask it to report only what it is very confident about.",
              "Self-judged confidence does not describe what matters.",
            ],
            ["Run it twice and keep everything.", "This doubles the noise."],
          ],
          "State criteria, not attitudes.",
          ["promptPractices", "developTests"],
        ],
        [
          "nullable",
          "schema",
          "hard",
          "An extraction schema requires a purchase order number, and documents without one come back with invented values. What is the fix?",
          [
            "Allow the field to be null and say to use null when the document does not state it.",
            "The model has a valid way to express absence.",
          ],
          [
            ["Make every field required.", "It increases pressure to invent."],
            ["Add 'do not hallucinate' and keep the schema.", "The schema still demands a value."],
            ["Delete invented values by hand.", "Plausible inventions are hard to spot."],
          ],
          "Design schemas so that missing information can be represented.",
          ["structured"],
        ],
      ],
    },
    {
      id: "context",
      name: "Context Management & Reliability",
      weight: 15,
      summary: "Keeping facts and sources intact.",
      items: [
        [
          "lossy-summary",
          "long-context",
          "medium",
          "After a long conversation is summarized, exact amounts and dates are replaced by vague phrases. What should be done?",
          [
            "Keep key facts in a structured record outside the summary and include it in each request.",
            "Exact values survive however the rest is condensed.",
          ],
          [
            ["Summarize more aggressively.", "More detail is lost."],
            ["Ask the user to repeat the values each turn.", "It shifts the burden to the user."],
            ["Trust the model to reconstruct the numbers.", "Reconstructed values may be wrong."],
          ],
          "Separate durable facts from compressible history.",
          ["memory", "compaction"],
        ],
        [
          "sources",
          "provenance",
          "medium",
          "A synthesis report states figures but nobody can tell which document each came from. What should subagents return?",
          [
            "Each claim with its source identifier and date, preserved through synthesis.",
            "Attribution travels with the claim and conflicts can be judged.",
          ],
          [
            ["A single combined paragraph.", "Sources are lost."],
            ["Only the figures.", "They cannot be verified."],
            ["A list of all documents at the end.", "It does not link claims to sources."],
          ],
          "Keep claim-to-source mappings.",
          ["citations"],
        ],
      ],
    },
  ],
  guides: [
    {
      slug: "claude-code-configuration",
      title: "Configuring Claude Code for a team",
      description: "Memory files, path rules, skills and CI for the CCAR-F configuration domain.",
      domainIds: ["claude-code"],
      intro: [
        "Configuration decides what Claude knows before the first prompt.",
        "Put each piece of guidance where its audience and scope are right.",
      ],
      objectives: [
        "Choose between project, user and path-scoped guidance.",
        "Run Claude Code non-interactively.",
      ],
      sections: [
        {
          id: "memory",
          heading: "Where guidance lives",
          bullets: [
            "Project CLAUDE.md: shared through version control.",
            "User CLAUDE.md: personal, across projects.",
            ".claude/rules with paths: loaded for matching files.",
          ],
        },
        {
          id: "skills",
          heading: "Skills and commands",
          paragraphs: [
            "A skill packages instructions that load when relevant or when invoked. Set context: fork when its working output should stay out of the main conversation.",
          ],
        },
        {
          id: "ci",
          heading: "Automation",
          paragraphs: [
            "Use print mode in pipelines, request JSON with a schema when software reads the result, and pre-approve only the tools the job needs.",
          ],
        },
      ],
      mistakes: ["Keeping team rules in a personal file.", "Relying on memory files for hard restrictions."],
      references: [
        { title: "Claude Code memory and CLAUDE.md", url: "https://code.claude.com/docs/en/memory" },
        { title: "Claude Code skills", url: "https://code.claude.com/docs/en/skills" },
      ],
      related: [],
    },
  ],
});
