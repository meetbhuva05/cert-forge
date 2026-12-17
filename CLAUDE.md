# CertForge: rules for Claude Code sessions

## Architecture

- Static export only. No server runtime, API routes, Server Actions, database, auth or runtime AI.
- Content lives in `src/data/certifications/<slug>/`. Never hardcode certification facts in components or duplicate exam logic per certification.
- Only server code imports `data/certifications/registry.ts`. Client components receive props.
- Exam logic: `features/exam`. Scoring: `lib/scoring`. Persistence: `lib/storage` (bump `STORAGE_VERSION` and add a migration on any schema change).
- Every page uses `pageMetadata()`. Private pages use `index: false` and stay out of `sitemap.ts`.
- Never put ads or third-party scripts in the exam session. Link to it with a plain `<a>`.
- Branding and URLs come from `config/site.ts`.

## Conventions

- TypeScript strict. No new dependency without a clear need.
- Status is never conveyed by color alone. Targets WCAG 2.2 AA.
- Before finishing: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`.

## Question quality

- Original only. Never use dumps, recalled exam items or paraphrases of the official sample questions.
- Verify every technical claim against current official documentation. Never invent APIs, parameters, modes or features.
- Scenario-based trade-offs with plausible distractors. Explain every option.
- Explanations must not refer to option letters or positions: options are shuffled.
- New content starts as `draft`. Publish only after review. If documentation cannot be reached, leave it `draft`.
- Never change published option ids; bump `version` when a question's meaning changes.
- Do not bulk-generate to hit a count, or describe questions that do not exist.
- Do not claim official verification that was not performed.
