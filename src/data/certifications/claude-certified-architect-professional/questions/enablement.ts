import { defineDomain } from "./define";

export default defineDomain("enablement", [
  {
    id: "dev-packaging",
    objective: "packaging",
    level: "medium",
    scenario: "dev-platform",
    prompt:
      "How should the workflow be distributed so that teams get it consistently while safety controls cannot be switched off locally?",
    options: [
      [
        "copy",
        false,
        "Ask each team to copy the original team's configuration folder into its repositories.",
        "Copies drift and receive no updates, and any team can edit the controls.",
      ],
      [
        "plugin",
        true,
        "Publish the skills, hooks, subagent and MCP configuration as a plugin in an internal marketplace, and enforce non-negotiable restrictions through managed settings.",
        "Plugins give a versioned, updatable package. Managed settings apply organization policy that lower scopes cannot override, while teams still add their own conventions.",
      ],
      [
        "wiki",
        false,
        "Document the setup on a wiki page and ask teams to follow it.",
        "Documentation enforces nothing, especially in unattended runs.",
      ],
      [
        "project",
        false,
        "Put every restriction in each repository's project settings.",
        "Those settings are controlled by whoever can change the repository, so they are not central enforcement.",
      ],
    ],
    why: "Separate what you want to share from what you must enforce. Package the former; enforce the latter centrally.",
    refs: ["plugins", "managedSettings", "permissions"],
  },
  {
    id: "dev-ci-permissions",
    objective: "configuration",
    level: "hard",
    scenario: "dev-platform",
    prompt:
      "A CI job runs Claude Code headless to fix failing tests. It may edit files and run the test command, and nothing else. Which configuration fits?",
    options: [
      [
        "bypass",
        false,
        "Use bypassPermissions and add a prompt instruction not to deploy.",
        "Bypassing permissions removes the checks, leaving only an instruction between the agent and anything the runner can do.",
      ],
      [
        "default",
        false,
        "Use the default mode and let prompts wait for a person.",
        "No person is watching a CI job, so it cannot rely on interactive approval.",
      ],
      [
        "dontask",
        true,
        "Use the dontAsk permission mode with an explicit allow list for file edits and the test command, and run the job without deployment credentials.",
        "In dontAsk mode anything that would prompt is denied, so only pre-approved actions run. Withholding credentials limits the effect of any mistake.",
      ],
      [
        "plan",
        false,
        "Use plan mode for the whole job.",
        "Plan mode is for exploring and proposing, so the job could not apply the fix.",
      ],
    ],
    why: "Unattended automation should fail closed: pre-approve exactly what is needed, deny the rest and minimize the environment's privileges.",
    refs: ["permissionModes", "permissions", "agentSdk"],
  },
  {
    id: "dev-accountability",
    objective: "accountability",
    level: "easy",
    scenario: "dev-platform",
    prompt:
      "Since the rollout, large AI-assisted pull requests are being approved within minutes. Which control best preserves human ownership of the code?",
    options: [
      [
        "ai-review",
        false,
        "Let the review subagent approve and merge changes that it passes.",
        "Automated review is useful input but removes the accountable human.",
      ],
      [
        "label",
        false,
        'Add an "AI-generated" label to every pull request.',
        "A label informs reviewers but does not require anyone to review or own the change.",
      ],
      [
        "ban",
        false,
        "Prohibit AI assistance for any change over ten lines.",
        "This discards the productivity gain without addressing how review is done.",
      ],
      [
        "owner",
        true,
        "Require a named engineer to be accountable for each change, with branch protection requiring human review, passing tests and a manageable change size.",
        "Ownership is assigned to a person and backed by enforced gates, while small changes make real review practical.",
      ],
    ],
    why: "AI assistance does not move accountability. Keep a person responsible and enforce the review path technically.",
    refs: ["permissions", "subagents"],
  },
]);
