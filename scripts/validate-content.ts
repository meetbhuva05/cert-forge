import { bundles } from "../src/data/certifications/bundles";
import { validateContent } from "../src/lib/validation/validate";

let failed = false;
for (const bundle of bundles) {
  const name = (bundle.certification as { code?: string }).code ?? "unknown";
  const errors = validateContent(bundle);
  if (errors.length) {
    failed = true;
    console.error(`${name}: ${errors.length} content error(s)`);
    for (const error of errors) console.error(`  - ${error}`);
  } else {
    console.log(
      `${name}: ${bundle.questions.length} questions, ${bundle.exams.length} exam(s), ${bundle.studyGuides.length} study guide(s) - OK`,
    );
  }
}
if (failed) process.exit(1);
