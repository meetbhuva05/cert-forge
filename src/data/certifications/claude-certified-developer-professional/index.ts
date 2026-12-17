import { commonFacts, starterBundle } from "../shared/starter";

export default starterBundle({
  certification: {
    id: "ccdv-p",
    slug: "claude-certified-developer-professional",
    name: "Claude Certified Developer – Professional",
    shortName: "Claude Developer Professional",
    code: "CCDV-P",
    order: 4,
    focus: "agent orchestration, reliability, observability, evaluation, security and fleet operations",
    summary:
      "Preparation for Anthropic's professional developer certification: operating production Claude systems and agent fleets.",
    overview: [
      "This certification validates that someone can operate production-grade Claude applications and agents.",
      "The scope of Developer Foundations is assumed knowledge. Items include multiple-response questions.",
    ],
    audience: [
      "Experienced developers who run Claude-based systems in production.",
      "Developer Foundations is recommended but not required.",
    ],
    questionTypes: ["single", "multiple"],
    examVersions: [
      {
        ...commonFacts,
        questionCount: 70,
        scoredCount: 60,
        format: "Scenario-based multiple-choice and multiple-response items",
        prerequisites: "None (Developer Foundations recommended)",
        fee: "USD 175",
        guideVersion: "1.0",
        guideEffective: "2026-11",
      },
    ],
    officialLinks: [],
  },
  pdf: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794947325/Claude_Certified_Developer-Professional_Exam_Guide.pdf",
  page: "https://anthropic-partners.skilljar.com/claude-certified-developer-professional-certification",
  objectives: {
    orchestration: "Multi-agent orchestration",
    durability: "Durable execution and state management",
    reliability: "Reliability engineering",
    throughput: "Scale and throughput management",
    telemetry: "Telemetry and instrumentation",
    monitoring: "Production monitoring and alerting",
    incident: "Incident response and learning loops",
    judge: "LLM-as-judge engineering",
    online: "Online quality measurement",
    cost: "Cost architecture at scale",
    latency: "Latency engineering",
    guardrails: "Runtime guardrail systems",
    identity: "Identity, secrets and audit",
    parallel: "Parallel agent orchestration",
    unattended: "Unattended agent operations",
  },
  domains: [
    {
      id: "orchestration",
      name: "Advanced Agent Architecture and Orchestration",
      weight: 17,
      summary: "Multi-agent patterns and state that survives interruption.",
      items: [
        [
          "subagent-context",
          "orchestration",
          "medium",
          "A supervisor's workers return irrelevant results. Each worker receives only a one-line task and has its own context. What is the best fix?",
          [
            "Have the supervisor pass the goal, constraints, relevant findings and required output format to each worker.",
            "A separate context does not inherit what the supervisor knows.",
          ],
          [
            ["Run twice as many workers.", "More workers with the same brief repeat the problem."],
            ["Assume workers can read the supervisor's history.", "Isolation means they cannot."],
            ["Ask workers to guess the wider goal.", "Guessing is what produces the drift."],
          ],
          "Delegation needs an explicit, complete brief.",
          ["subagents"],
        ],
        [
          "resume",
          "durability",
          "hard",
          "A multi-hour agent is interrupted and restarted. It repeats actions that already had side effects. What design prevents this?",
          [
            "Persist checkpoints of completed steps outside the context and make side-effecting tools idempotent.",
            "The agent can resume from recorded state and repeats become harmless.",
          ],
          [
            [
              "Tell the agent to remember not to repeat itself.",
              "A restarted context has nothing to remember.",
            ],
            ["Use a larger context window.", "It does not survive a process restart."],
            ["Disable all retries.", "Transient failures would then end the run."],
          ],
          "Durability comes from external state and safe repeats.",
          ["agentSdk", "memory"],
        ],
      ],
    },
    {
      id: "production",
      name: "Production Integration, Reliability, and Knowledge Grounding",
      weight: 20,
      summary: "Resilience, throughput and grounded retrieval.",
      items: [
        [
          "platform-parity",
          "reliability",
          "hard",
          "A team plans to fail over to the same model on a different cloud platform. The application relies on several API features. What must be verified before relying on the fallback?",
          [
            "That every feature in use is available there and behaves acceptably, by running the evaluation suite against the fallback path.",
            "Feature availability can differ by platform, and an untested fallback may fail when needed.",
          ],
          [
            ["Only that the model name looks similar.", "A name says nothing about feature support."],
            ["Only that the platform's status page is green.", "Availability does not show compatibility."],
            [
              "Nothing, because the same model behaves identically everywhere.",
              "Request features and limits can differ.",
            ],
          ],
          "Test a fallback like any other production path.",
          ["developTests"],
        ],
        [
          "binding-limit",
          "throughput",
          "medium",
          "A workload gets 429 responses while its request rate is well under the requests-per-minute limit. What should be checked next?",
          [
            "The input and output token-per-minute limits and the rate limit response headers.",
            "Token throughput is limited separately and may be the binding constraint.",
          ],
          [
            ["Only the DNS configuration.", "The service is responding with rate limit errors."],
            ["The HTML of the status page.", "It does not show your own limits."],
            ["Nothing: 429 can only mean too many requests per minute.", "Several limits can produce it."],
          ],
          "Find which limit binds before designing around it.",
          ["rateLimits"],
        ],
      ],
    },
    {
      id: "observability",
      name: "Observability and Production Monitoring",
      weight: 12,
      summary: "Instrumentation, service levels and drift.",
      items: [
        [
          "content-capture",
          "telemetry",
          "medium",
          "Claude Code telemetry is being enabled for a team. Privacy rules forbid collecting prompt text. What should be done?",
          [
            "Enable telemetry and leave prompt content logging off, then verify the exported events show it redacted.",
            "Usage and cost signals can be collected without prompt text, and verification proves it.",
          ],
          [
            ["Turn on prompt logging and delete entries later.", "The data has already been collected."],
            ["Disable all telemetry.", "Operators lose signals that privacy rules do not forbid."],
            ["Assume the collector removes prompts.", "An unverified assumption is not a control."],
          ],
          "Capture the minimum and verify it.",
          ["monitoring"],
        ],
        [
          "slo",
          "monitoring",
          "easy",
          "Which is the most useful service level indicator for a streaming chat assistant's responsiveness?",
          [
            "Time to first token at a high percentile.",
            "It reflects what users feel first and exposes slow tails.",
          ],
          [
            [
              "The average number of tokens in the system prompt.",
              "A cause to inspect, not a user-facing indicator.",
            ],
            ["Total requests since launch.", "It measures volume."],
            ["The number of deployed versions.", "Unrelated to responsiveness."],
          ],
          "Choose indicators that track user experience.",
          ["latency", "streaming"],
        ],
      ],
    },
    {
      id: "incidents",
      name: "Advanced Debugging and Incident Response",
      weight: 10,
      summary: "Triage, rollback and learning from failures.",
      items: [
        [
          "rollback",
          "incident",
          "medium",
          "Answer quality drops sharply an hour after a prompt release. What comes first?",
          [
            "Roll back to the previous prompt version, then reproduce the failures and add them to the regression suite.",
            "Restore service first, then learn from the evidence.",
          ],
          [
            ["Debug in production until the cause is understood.", "Users keep receiving bad answers."],
            ["Edit the live prompt repeatedly.", "Untested edits can make it worse."],
            ["Wait a week to see whether it recovers.", "Nothing about a release defect fixes itself."],
          ],
          "Mitigate, then diagnose, then prevent recurrence.",
          ["developTests", "evals"],
        ],
      ],
    },
    {
      id: "evaluation",
      name: "Evaluation Engineering and Quality Assurance",
      weight: 12,
      summary: "Judge quality and live measurement.",
      items: [
        [
          "judge-upgrade",
          "judge",
          "medium",
          "The model that powers an LLM judge is being upgraded. The judge gates releases. What should happen before the switch?",
          [
            "Re-score a human-labeled set with the new judge and compare agreement and score distribution with the old one.",
            "A new judge model can shift verdicts even with an unchanged rubric.",
          ],
          [
            ["Switch at once, since the rubric is unchanged.", "The same rubric can be applied differently."],
            ["Lower the passing threshold to be safe.", "It changes the gate without evidence."],
            ["Delete the old scores.", "The comparison baseline is lost."],
          ],
          "Treat the judge as a versioned component that needs its own tests.",
          ["evals", "deprecations"],
        ],
        [
          "ab",
          "online",
          "medium",
          "Offline tests favor a new prompt. How should its effect on real users be confirmed?",
          [
            "Release it to a sample of traffic beside the current version, compare defined metrics and keep rollback ready.",
            "Live traffic contains cases the offline set may lack, and exposure is limited.",
          ],
          [
            ["Replace the old prompt for everyone immediately.", "A hidden regression reaches all users."],
            ["Ask the author whether it seems better.", "Not a measurement."],
            ["Compare against last year's traffic without controls.", "Many other things will have changed."],
          ],
          "Confirm offline results with controlled online measurement.",
          ["developTests"],
        ],
      ],
    },
    {
      id: "cost",
      name: "Cost and Latency Optimization at Scale",
      weight: 8,
      summary: "Fleet-level cost and latency.",
      items: [
        [
          "parallel-tools",
          "latency",
          "medium",
          "An agent turn makes three independent lookups one after another and latency is too high. What is the most direct improvement?",
          [
            "Execute the independent tool calls concurrently.",
            "Total wait approaches the slowest call instead of the sum.",
          ],
          [
            ["Lower the output token limit.", "The time is spent waiting on tools."],
            ["Remove two of the lookups.", "The answer may then be incomplete."],
            ["Add a third retry to each call.", "Retries do not shorten successful calls."],
          ],
          "Parallelize work that has no dependencies.",
          ["tools", "latency"],
        ],
      ],
    },
    {
      id: "security",
      name: "Runtime Guardrails and Production Security",
      weight: 11,
      summary: "Deterministic enforcement and workload identity.",
      items: [
        [
          "static-keys",
          "identity",
          "medium",
          "A production workload uses a long-lived API key stored in its deployment configuration. Which change most reduces the risk of a leaked credential?",
          [
            "Use workload identity federation so the workload exchanges its own identity for short-lived tokens.",
            "No static secret needs to be stored, and tokens expire.",
          ],
          [
            ["Base64-encode the key.", "Encoding is reversible."],
            ["Share one key across all services.", "It widens the impact of a leak."],
            ["Email the key to fewer people.", "The stored static key remains."],
          ],
          "Prefer short-lived, identity-based credentials.",
          ["wif"],
        ],
        [
          "destructive",
          "guardrails",
          "hard",
          "An agent can run shell commands in an environment with production access. What best prevents destructive actions under a hostile instruction?",
          [
            "Run it in a sandbox without production credentials and deny dangerous operations with enforced rules.",
            "The capability is removed or blocked regardless of what the model is told.",
          ],
          [
            ["Add 'never delete data' to the system prompt.", "Instructions can be bypassed."],
            ["Review the logs each Friday.", "Damage happens before review."],
            ["Use a more capable model.", "Capability is not a security boundary."],
          ],
          "Enforce limits outside the model.",
          ["permissions", "hooks", "injection"],
        ],
      ],
    },
    {
      id: "fleet",
      name: "Agent Fleet Operations for Software Delivery",
      weight: 10,
      summary: "Parallel and unattended coding agents.",
      items: [
        [
          "worktrees",
          "parallel",
          "easy",
          "Several coding agents work on one repository at once and overwrite each other's files. What should be changed?",
          [
            "Give each agent its own git worktree and merge the results deliberately.",
            "Separate working directories and branches stop agents editing the same checkout.",
          ],
          [
            ["Ask the agents to take turns politely.", "Nothing enforces it."],
            ["Commit after every keystroke.", "They still share one working directory."],
            ["Turn off version control.", "Conflicts become unrecoverable."],
          ],
          "Isolate parallel work.",
          ["worktrees"],
        ],
        [
          "unattended",
          "unattended",
          "medium",
          "A scheduled agent responds to failed builds overnight. What should happen when it cannot fix one within its limits?",
          [
            "Stop, record what it tried and notify an on-call person with the evidence.",
            "A bounded agent with a clear escalation path fails visibly.",
          ],
          [
            ["Keep trying until morning with no limit.", "Cost and damage can grow unchecked."],
            ["Disable the failing tests and report success.", "It hides the defect."],
            ["Exit silently.", "Nobody knows the build is still broken."],
          ],
          "Design escalation and limits before running unattended.",
          ["headless", "agentSdk"],
        ],
      ],
    },
  ],
  guides: [
    {
      slug: "production-reliability",
      title: "Production reliability for Claude services",
      description: "Failure classes, rate limits and safe recovery for CCDV-P.",
      domainIds: ["production", "incidents"],
      intro: [
        "Reliable services decide in advance what each kind of failure means.",
        "Retries help only with transient problems.",
      ],
      objectives: ["Separate transient errors from content outcomes.", "Plan rollback before release."],
      sections: [
        {
          id: "classes",
          heading: "Classify the outcome",
          bullets: [
            "429: a rate limit; back off and honor retry-after.",
            "529: overload; back off.",
            "Invalid request: fix the request, do not retry.",
            "Refusal or context-window stop: a content outcome, not an outage.",
          ],
        },
        {
          id: "limits",
          heading: "Know which limit binds",
          paragraphs: [
            "Requests, input tokens and output tokens per minute are limited separately. Read the response headers before changing architecture.",
          ],
        },
        {
          id: "recover",
          heading: "Recover and learn",
          paragraphs: [
            "Restore the previous known-good version first, then turn the failing cases into regression tests and alerts.",
          ],
        },
      ],
      mistakes: ["Retrying every failure the same way.", "Releasing prompts without a rollback path."],
      references: [
        { title: "API errors", url: "https://platform.claude.com/docs/en/api/errors" },
        { title: "Rate limits", url: "https://platform.claude.com/docs/en/api/rate-limits" },
      ],
      related: [],
    },
  ],
});
