import type { ContentBundle } from "@/lib/validation/validate";
import certification from "./config.json";
import domains from "./domains.json";
import scenarios from "./scenarios.json";
import exams from "./exams.json";
import studyGuides from "./study-guides";
import design from "./questions/design";
import prompting from "./questions/prompting";
import integration from "./questions/integration";
import evaluation from "./questions/evaluation";
import governance from "./questions/governance";
import stakeholders from "./questions/stakeholders";
import enablement from "./questions/enablement";
import setTwo from "./questions/set-two";

const bundle: ContentBundle = {
  certification,
  domains,
  scenarios,
  exams,
  studyGuides,
  questions: [
    ...design,
    ...prompting,
    ...integration,
    ...evaluation,
    ...governance,
    ...stakeholders,
    ...enablement,
    ...setTwo,
  ],
};

export default bundle;
