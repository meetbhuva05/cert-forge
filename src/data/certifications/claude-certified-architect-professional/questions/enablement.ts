import { defineDomain } from "./define";

export default defineDomain("enablement", [
  {
    id: "dev-packaging",
    objective: "packaging",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "Teams must receive the same skills, hooks and server configuration, and local users must not be able to switch the safety restrictions off.\n\nHow should you distribute the workflow?",
    options: [
      [
        "copy",
        false,
        "Ask each team to copy the original configuration folder into its repositories",
        "Copies drift and receive no updates, and any team can edit the controls.",
      ],
      [
        "plugin",
        true,
        "An internal marketplace plugin, with restrictions held in managed settings",
        "Plugins give a versioned, updatable package. Managed settings apply organization policy that lower scopes cannot override, while teams still add their own conventions.",
      ],
      [
        "wiki",
        false,
        "A wiki page describing the setup, which each team is asked to follow closely",
        "Documentation enforces nothing, especially in unattended runs.",
      ],
      [
        "project",
        false,
        "An internal marketplace plugin, with restrictions held in project settings",
        "Those settings are controlled by whoever can change the repository, so they are not central enforcement.",
      ],
    ],
    why: "Separate what you want to share from what you must enforce. Package the former; enforce the latter centrally.",
    refs: ["plugins", "managedSettings", "permissions"],
    version: 2,
  },
  {
    id: "dev-ci-permissions",
    objective: "configuration",
    level: "hard",
    scenario: "dev-platform",
    prompt:
      "A headless Claude Code job in CI fixes failing tests. It may edit files and run the test command, and nothing else. No person is available to answer a prompt.\n\nWhich configuration fits?",
    options: [
      [
        "bypass",
        false,
        "bypassPermissions mode, with a prompt instruction that forbids deploying",
        "Bypassing permissions removes the checks, leaving only an instruction between the agent and anything the runner can do.",
      ],
      [
        "default",
        false,
        "default mode, leaving permission prompts to wait until a person answers",
        "No person is watching a CI job, so it cannot rely on interactive approval.",
      ],
      [
        "dontask",
        true,
        "dontAsk mode with allow rules for edits and tests, and no deploy secrets",
        "In dontAsk mode anything that would prompt is denied, so only pre-approved actions run. Withholding credentials limits the effect of any mistake.",
      ],
      [
        "plan",
        false,
        "plan mode for the whole job, with the test command allowed by a rule",
        "Plan mode is for exploring and proposing, so the job could not apply the fix.",
      ],
    ],
    why: "Unattended automation should fail closed: pre-approve exactly what is needed, deny the rest and minimize the environment's privileges.",
    refs: ["permissionModes", "permissions", "agentSdk"],
    version: 2,
  },
  {
    id: "dev-accountability",
    objective: "accountability",
    level: "easy",
    scenario: "dev-platform",
    prompt:
      "Since the rollout, large AI-assisted pull requests are being approved within minutes. Engineers should keep using the tool, and people must remain answerable for the code.\n\nWhich control should you introduce?",
    options: [
      [
        "ai-review",
        false,
        "Let the review subagent approve and merge every change that it has passed",
        "Automated review is useful input but removes the accountable human.",
      ],
      [
        "label",
        false,
        "Add an AI-generated label to each pull request so reviewers know its origin",
        "A label informs reviewers but does not require anyone to review or own the change.",
      ],
      [
        "ban",
        false,
        "Forbid AI assistance for any change that is longer than about ten lines",
        "This discards the productivity gain without addressing how review is done.",
      ],
      [
        "owner",
        true,
        "A named accountable engineer, required review and tests, and small changes",
        "Ownership is assigned to a person and backed by enforced gates, while small changes make real review practical.",
      ],
    ],
    why: "AI assistance does not move accountability. Keep a person responsible and enforce the review path technically.",
    refs: ["permissions", "subagents"],
    version: 2,
  },
]);
