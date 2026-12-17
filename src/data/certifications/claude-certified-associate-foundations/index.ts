import { commonFacts, starterBundle } from "../shared/starter";

export default starterBundle({
  certification: {
    id: "ccao-f",
    slug: "claude-certified-associate-foundations",
    name: "Claude Certified Associate – Foundations",
    shortName: "Claude Associate Foundations",
    code: "CCAO-F",
    order: 2,
    focus: "prompting, output review, feature selection, workflows and responsible use",
    summary:
      "Preparation for Anthropic's certification on using Claude well in professional work: prompting, checking output, choosing features and handling data responsibly.",
    overview: [
      "This certification validates that someone can use Claude effectively and responsibly in a professional setting.",
      "Items describe work situations and ask for a judgment. The guide says they do not require recall of pricing, context-window sizes or rate limits.",
    ],
    audience: [
      "Professionals in any function who use Claude regularly in their work.",
      "No technical prerequisite; hands-on experience is recommended but not required.",
    ],
    questionTypes: ["single", "multiple"],
    examVersions: [
      {
        ...commonFacts,
        questionCount: 70,
        scoredCount: 60,
        format: "Scenario-based multiple-choice items; each item states how many responses to select",
        prerequisites: "None",
        fee: "USD 99",
        guideVersion: "1.1",
        guideEffective: "2026-12-07",
      },
    ],
    officialLinks: [],
  },
  pdf: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf",
  page: "https://anthropic-partners.skilljar.com/claude-certified-associate-foundations-certification",
  objectives: {
    construction: "Prompt construction",
    decomposition: "Task decomposition and sequencing",
    fitness: "Output evaluation and fitness for purpose",
    verification: "Hallucination detection and verification",
    escalation: "Review depth and escalation",
    capability: "Capability selection",
    model: "Model and effort selection",
    memory: "Context and memory management",
    delegation: "Delegation and workflow redesign",
    repeatable: "Repeatable workflow design",
    project: "Project configuration",
    connectors: "Connector and knowledge management",
    appropriateness: "Use-case appropriateness",
    data: "Data protection in practice",
  },
  domains: [
    {
      id: "prompting",
      name: "Task Definition and Prompting",
      weight: 15,
      summary: "Stating objectives, context and format, and breaking large work into steps.",
      items: [
        [
          "missing-context",
          "construction",
          "easy",
          "A request for 'an announcement about the new expense policy' produces a generic draft. What most improves the next attempt?",
          [
            "State the audience, what changed, what readers must do, the tone and the length, and paste the policy.",
            "Claude cannot know these unless they are supplied, and they determine whether the draft is usable.",
          ],
          [
            ["Ask for a better announcement.", "Gives no new information to act on."],
            ["Send the identical request again.", "The same gap yields the same kind of output."],
            ["Ask for a much longer draft.", "Length does not supply the missing facts."],
          ],
          "Give the context a capable new colleague would need.",
          ["promptPractices"],
        ],
        [
          "staged-report",
          "decomposition",
          "medium",
          "A market report must combine interview notes, survey data and a recommendation. A single large request gives shallow results. What is the better approach?",
          [
            "Work in stages: extract findings from each source, check them, then draft the recommendation from the checked findings.",
            "Each stage is small enough to verify before the next one depends on it.",
          ],
          [
            ["Add 'be thorough' to the single request.", "An exhortation does not create checkpoints."],
            ["Drop the interview notes to shorten the request.", "This loses evidence the report needs."],
            [
              "Ask for the recommendation first and the evidence afterwards.",
              "Evidence gathered to fit a conclusion is unreliable.",
            ],
          ],
          "Decompose multi-part deliverables and validate between steps.",
          ["agents", "promptPractices"],
        ],
      ],
    },
    {
      id: "evaluation",
      name: "Output Evaluation and Quality Control",
      weight: 20,
      summary: "Judging fitness for purpose, catching unsupported claims and deciding review depth.",
      items: [
        [
          "citation-check",
          "verification",
          "easy",
          "A draft cites a study with a precise percentage that you have never seen. It will go into a board paper. What should you do?",
          [
            "Open the original source and confirm the study exists and states that figure before using it.",
            "Specific, confident details can be wrong, and only the source settles it.",
          ],
          [
            ["Keep it because it is very specific.", "Precision is not evidence."],
            [
              "Ask Claude whether it is sure and keep it if it says yes.",
              "Self-confirmation is not independent verification.",
            ],
            ["Round the number so small errors matter less.", "A rounded fabrication is still fabricated."],
          ],
          "Verify consequential claims against primary sources.",
          ["citations"],
        ],
        [
          "review-depth",
          "escalation",
          "medium",
          "Which output needs the most thorough human review before use?",
          [
            "A contract clause summary that a client will rely on to make a decision.",
            "External reliance and legal consequences make errors costly.",
          ],
          [
            ["A list of ideas for a team social event.", "Errors are harmless and easy to spot."],
            ["A rough outline for your own notes.", "It is internal and will be reworked."],
            [
              "Alternative subject lines for an internal newsletter.",
              "The stakes are low and you choose among them.",
            ],
          ],
          "Scale review to consequence and audience.",
          ["developTests"],
        ],
        [
          "exact-numbers",
          "fitness",
          "medium",
          "You need exact totals and percentages from a large spreadsheet. Which approach is most dependable?",
          [
            "Have Claude calculate with code execution on the uploaded file, then spot-check the results.",
            "Code computes exactly, and the check confirms the right columns and rows were used.",
          ],
          [
            [
              "Ask Claude to estimate the totals by reading the pasted rows.",
              "Arithmetic by reading is error-prone at scale.",
            ],
            [
              "Accept the first answer if it is nicely formatted.",
              "Formatting says nothing about correctness.",
            ],
            ["Summarize only the first few rows.", "Totals require all the data."],
          ],
          "Use computation for anything that must be exact.",
          ["appFiles"],
        ],
      ],
    },
    {
      id: "capability",
      name: "Capability, Model, and Context Selection",
      weight: 15,
      summary: "Choosing features, model and effort, and managing what Claude remembers.",
      items: [
        [
          "research-feature",
          "capability",
          "easy",
          "You need a sourced overview of a fast-moving regulatory topic drawn from many current web pages. Which capability fits best?",
          [
            "Research with web search, then check the key citations.",
            "Research runs multiple searches that build on each other and returns sources you can verify.",
          ],
          [
            ["A normal chat with web search turned off.", "Without search, recent changes may be missing."],
            ["An incognito chat.", "Incognito affects history and memory, not research depth."],
            [
              "A Project containing only last year's memo.",
              "One old document cannot show current developments.",
            ],
          ],
          "Match the capability to the need for current, sourced information.",
          ["appResearch"],
        ],
        [
          "incognito",
          "memory",
          "easy",
          "You want to explore a one-off personal question without it being saved to chat history or memory. What should you use?",
          [
            "An incognito chat.",
            "Incognito chats are not saved to history or to memory. Retention for a limited period still applies.",
          ],
          [
            ["A new Project.", "Project chats are saved and projects keep their own memory."],
            ["An ordinary chat that you rename.", "Renaming does not stop it being saved."],
            [
              "A message asking Claude to forget it afterwards.",
              "A request in the chat is not the control designed for this.",
            ],
          ],
          "Know which control governs history and memory, and that it is not the same as zero retention.",
          ["appIncognito", "appMemory"],
        ],
        [
          "model-choice",
          "model",
          "medium",
          "Hundreds of short product descriptions need a consistent rewrite to a simple template. What is the sensible model choice?",
          [
            "Try a faster, lower-cost model on a sample and keep it if quality meets the bar.",
            "Simple, repetitive work often does not need the most capable tier, and a sample tests that.",
          ],
          [
            [
              "Always use the most capable model at the highest effort.",
              "It adds cost and delay without a shown benefit.",
            ],
            [
              "Choose whichever model has the newest name, without testing.",
              "The name does not show fitness for this task.",
            ],
            ["Alternate models at random.", "This makes output inconsistent."],
          ],
          "Pick the smallest option that meets the quality requirement.",
          ["effort", "developTests"],
        ],
      ],
    },
    {
      id: "workflow",
      name: "Workflow Design and Integration",
      weight: 18,
      summary: "Deciding what to delegate and turning repeated tasks into reliable workflows.",
      items: [
        [
          "delegation",
          "delegation",
          "medium",
          "In a hiring process, which step should clearly stay with a person?",
          [
            "Deciding which candidate receives the offer.",
            "The decision has major consequences for people and requires human accountability.",
          ],
          [
            ["Drafting interview questions from the job description.", "Easily reviewed before use."],
            ["Formatting interview notes into a template.", "Low-risk and reversible."],
            ["Suggesting times for interviews.", "Simple logistics."],
          ],
          "Keep judgment with serious, hard-to-reverse consequences human.",
          ["usagePolicy"],
        ],
        [
          "handover",
          "repeatable",
          "medium",
          "A weekly status report is produced with a different improvised prompt each time, and a colleague will take it over. What makes it repeatable?",
          [
            "Set up a Project with standing instructions and reference material, and document the inputs and checks.",
            "Consistent configuration travels with the workflow instead of living in one person's head.",
          ],
          [
            [
              "Send the colleague your latest chat transcript only.",
              "A transcript does not state what is required each week.",
            ],
            ["Ask the colleague to improvise too.", "Results will vary between people and weeks."],
            ["Rely on your own memory settings.", "The colleague does not have your memory."],
          ],
          "Capture recurring work as shared configuration plus a short procedure.",
          ["appProjects"],
        ],
      ],
    },
    {
      id: "configuration",
      name: "Configuration and Knowledge Management",
      weight: 15,
      summary: "Using Projects, instructions, knowledge sources, Skills and connectors.",
      items: [
        [
          "instruction-or-knowledge",
          "project",
          "medium",
          "In a Project, where do a fixed tone of voice rule and a 40-page product manual belong?",
          [
            "The rule in project instructions and the manual in project knowledge.",
            "Instructions shape behavior on every request; knowledge is reference material to draw on.",
          ],
          [
            ["Both pasted into each message.", "Repetitive and inconsistent."],
            ["The manual in instructions and the rule in an uploaded file.", "This inverts their roles."],
            ["Neither: rely on Claude's general knowledge.", "It does not contain your private material."],
          ],
          "Separate how to behave from what to consult.",
          ["appProjects"],
        ],
        [
          "live-source",
          "connectors",
          "easy",
          "The team's figures change daily in a shared drive. What is better than uploading a copy once a month?",
          [
            "Connect the drive so current documents can be retrieved, and keep the folder well organized.",
            "A connector reaches the maintained source instead of a stale snapshot.",
          ],
          [
            [
              "Ask Claude to remember last month's figures.",
              "Memory is not a data source for changing numbers.",
            ],
            ["Retype the figures in each chat.", "Slow and error-prone."],
            ["Upload every historical version at once.", "Old copies add noise and conflicts."],
          ],
          "Choose connectors for changing sources and uploads for stable ones.",
          ["appConnectors"],
        ],
      ],
    },
    {
      id: "governance",
      name: "Responsible Use, Data Protection, and Governance",
      weight: 17,
      summary: "Judging whether a use is appropriate and protecting sensitive information.",
      items: [
        [
          "regulated-upload",
          "data",
          "easy",
          "A colleague is about to paste a customer's full account record into a chat to get help wording one reply. What should you advise?",
          [
            "Share only the details the reply needs, with identifiers removed, and follow the organization's data policy.",
            "The wording task does not require the full record.",
          ],
          [
            [
              "Paste it all, so the reply is as personal as possible.",
              "It exposes data the task does not need.",
            ],
            ["Paste it and then delete the chat.", "Deleting later does not undo having shared it."],
            ["Translate the record first.", "The sensitive content is unchanged."],
          ],
          "Minimize what you share.",
          ["usagePolicy"],
        ],
        [
          "safeguards",
          "appropriateness",
          "hard",
          "A colleague proposes that Claude send final rejection decisions on benefit applications with no review. How should the use be classified?",
          [
            "Appropriate only with safeguards: Claude may draft, while a qualified person decides and applicants can contest.",
            "A consequential decision about people needs accountable human review.",
          ],
          [
            [
              "Appropriate as proposed, since it is faster.",
              "Speed does not address harm from a wrong decision.",
            ],
            ["Appropriate if the emails are polite.", "Tone does not change the consequence."],
            [
              "Inappropriate for Claude to touch any part of the process.",
              "Drafting and summarizing under review can be reasonable.",
            ],
          ],
          "Classify by consequence and define the safeguard.",
          ["usagePolicy"],
        ],
      ],
    },
  ],
  guides: [
    {
      slug: "prompting-and-review",
      title: "Writing clear requests and checking what comes back",
      description: "A practical loop for CCAO-F: define the task, review the output, diagnose the gap.",
      domainIds: ["prompting", "evaluation"],
      intro: [
        "Most disappointing output traces to something the request never said.",
        "Review effort should follow the consequence of being wrong.",
      ],
      objectives: [
        "Write a request with context, task, constraints and format.",
        "Verify consequential claims.",
      ],
      sections: [
        {
          id: "request",
          heading: "What a complete request contains",
          bullets: [
            "Who it is for and why.",
            "The source material.",
            "Constraints: length, tone, what to avoid.",
            "The output format.",
          ],
        },
        {
          id: "diagnose",
          heading: "Diagnose before rewriting",
          paragraphs: [
            "Name the gap: missing context, ambiguous instruction, absent constraint or wrong approach. Fix that one thing and compare the result.",
          ],
        },
        {
          id: "verify",
          heading: "Verify what matters",
          paragraphs: [
            "Check names, numbers, quotations and citations against sources. Asking the model to confirm itself is not verification.",
          ],
        },
      ],
      mistakes: ["Adding 'be better' instead of information.", "Treating confident wording as accuracy."],
      references: [
        {
          title: "Prompting best practices",
          url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices",
        },
      ],
      related: [],
    },
  ],
});
