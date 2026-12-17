# CertForge

Free, static certification preparation platform. Covers five certifications: CCAR-P, CCAO-F, CCDV-F, CCDV-P and CCAR-F.

"CertForge" is a provisional name. Its availability as a name or domain has not been checked. It is set in `src/config/site.ts`; the logo is `src/components/layout/logo.tsx` and `src/app/icon.svg`.

Independent project, not affiliated with or endorsed by Anthropic.

## Stack

Next.js 16 (App Router, `output: "export"`), React 19, TypeScript 5.9 (strict), Tailwind CSS 4, Zustand, Recharts, Lucide, Zod, Vitest, React Testing Library, Playwright, ESLint 9, Prettier. No backend, database or runtime AI.

TypeScript 5.9 and ESLint 9 are used instead of the newest majors because the Next.js lint tooling did not yet support them together.

## Architecture

```
src/
  app/(site)/     public pages with header and footer
  app/(exam)/     the distraction-free exam session
  app/og/         social card and PNG icons, rendered at build time
  components/     ui, layout, seo, ads, analytics
  features/       certifications, exam, practice, results, dashboard
  data/certifications/<slug>/   content for one certification
  config/         site, ads, analytics
  lib/            validation, storage, scoring, seo
scripts/          content validation, post-build host files, static preview server
tests/            unit, e2e
```

Server components read content at build time through `data/certifications/registry.ts` and pass each page only what it needs. Public content is in the generated HTML. Exam, practice, results and dashboard are client components.

## Commands

Requires Node 22 (20.19 or later).

```bash
npm install
npm run dev          # development server on http://localhost:3000
npm run validate     # validate question and exam data
npm run lint
npm run typecheck
npm test             # unit tests
npm run build        # validate, build to out/, write _headers and ads.txt
npm run preview      # serve out/ on http://127.0.0.1:3100
npm run test:e2e     # needs a build first
```

For end-to-end tests run `npx playwright install chromium` once, or use an installed browser:

```powershell
$env:PW_CHANNEL="msedge"; npm run test:e2e
```

## Deployment (Cloudflare Workers, static assets)

`wrangler.jsonc` uploads the exported `out/` folder. No server code runs, and no OpenNext adapter is needed.

1. Push the repository to GitHub.
2. In Cloudflare: Workers & Pages, create an application from the repository. The project name must match `name` in `wrangler.jsonc` (`cert-forge`).
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
4. Add the variables from `.env.example` that you use as **build** variables: they are embedded at build time.
5. Custom domain: in the Worker, Settings, Domains & Routes, add the domain.
6. HTTPS: Cloudflare issues certificates automatically. Turn on "Always Use HTTPS". `_headers` sends HSTS.
7. Set `NEXT_PUBLIC_SITE_URL` to the final origin and rebuild.

A Cloudflare Pages project also works: build command `npm run build`, output directory `out`.

Any static host works if it serves `index.html` for directories and `404.html` for misses. Apply the headers from `out/_headers` using that host's mechanism.

Environment variables prefixed `NEXT_PUBLIC_` are embedded in public JavaScript. They are not secrets.

## Content

### Add a question

For CCAR-P, edit `questions/<domain>.ts` and add an entry (the other four keep their domains and questions in `<slug>/index.ts`, with the compact form defined in `shared/starter.ts`):

```ts
{
  id: "short-unique-name",            // becomes ccarp-<domain>-short-unique-name
  objective: "retrieval",             // an objective id from domains.json
  level: "medium",
  scenario: "care-knowledge",         // optional
  status: "draft",                    // publish only after review
  prompt: "...",
  options: [
    ["stable-id", true, "Option text", "Why it is right"],
    ["other-id", false, "Option text", "Why it is wrong"],
  ],
  why: "Overall explanation and principle.",
  refs: ["retrieval"],                // keys from shared/refs.ts
}
```

Two or more correct options make a multiple-response item; say "(Select two.)" in the prompt. Never change an option id after publishing: saved attempts refer to it. See [docs/CONTENT.md](docs/CONTENT.md) for the authoring and review workflow.

### Add a shared scenario

Add an object to `scenarios.json` and reference its `id` from questions.

### Add an exam

Add an object to `exams.json` with `questionIds`, `questionCount`, `durationMinutes` and `status`. Set `isFullLength: true` only when it has the official item count. Listing pages, routes and the sitemap update automatically.

### Publish a study guide

Add an entry to `study-guides/index.ts` with `status: "published"`. It needs at least three sections and official references.

### Add a certification

1. Add a folder under `src/data/certifications/`. Start with `shared/starter.ts` (one file) and move to the split layout used by CCAR-P as it grows.
2. Take every exam figure from the official guide. `examVersions` holds one entry per guide version; the latest effective one is shown, and each exam records the `guideVersion` it was built for.
3. Register the bundle in `src/data/certifications/bundles.ts`. `order` controls the listing order.

A certification is indexed and listed in the sitemap only when it has at least 12 published questions, every domain covered and a study guide (`MIN_QUESTIONS_TO_INDEX` in `registry.ts`). The question id prefix is derived from the certification id and must never change.

### Validate

`npm run validate` checks duplicate ids, answer, domain, objective and scenario references, explanations, documentation references, enabled question types, exam counts, duplicates within exams and unpublished questions in published exams. The build fails on any error.

## SEO

Set `NEXT_PUBLIC_SITE_URL`. Without it, canonical URLs are omitted and the sitemap is empty. Every page builds its metadata with `pageMetadata()`; private pages pass `index: false`. JSON-LD helpers are in `src/lib/seo/jsonld.ts`.

Search Console: add a URL-prefix property, copy the HTML-tag token into `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, deploy, verify, then submit `/sitemap.xml`.

## AdSense

Disabled until both a valid publisher id and a consent provider are set.

1. Apply to AdSense with the site live. Approval is not guaranteed.
2. In AdSense, Privacy & messaging, create the consent message(s). This is Google's certified consent management platform, delivered by the AdSense script. Then set `NEXT_PUBLIC_CONSENT_PROVIDER=google-cmp`. Use `external` only if you have installed another Google-certified CMP yourself.
3. Set `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-################` and the slot ids.
4. Rebuild. `out/ads.txt` is generated from the publisher id.
5. Keep Auto ads off, or exclude URLs containing `/session/`.

A cookie banner alone is not regulatory compliance. Get advice for the regions you serve. Ads never render in the exam session, which is entered with a full page load.

## Analytics

Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` and a consent provider. Consent Mode defaults to denied; your CMP must send the update. In the GA4 data stream, turn off the "page changes based on browser history events" option under enhanced measurement, since the app sends its own page views without query strings. Events: certification_viewed, mock_exam_started, mock_exam_completed, practice_started, practice_completed, study_guide_viewed, exam_resumed. No answers or scores are sent.

## How local progress works

Sessions, attempts, practice records and bookmarks live in `localStorage` under `certforge.progress`, versioned with migrations (`src/lib/storage`). Exams store an absolute deadline, so refreshing or closing the tab does not pause or reset them. Unreadable data is copied to `certforge.progress.corrupt`. The dashboard can export, import (validated) and clear.

## Known limitations

- CCAR-P has 70 questions, a half-length mock and a full-length mock (which reuses the half-length questions). CCAO-F, CCDV-F, CCDV-P and CCAR-F have 12 to 15 starter questions and a short diagnostic mock each. The target is ten full-length exams per certification.
- The starter sets have no shared scenarios and no multiple-response items yet, and their correct answers are usually the longest option. Fix this before relying on them.
- Questions were drafted with AI assistance and have not had independent human expert review.
- No matching or yes/no items are published, because no published question needs them. The engine supports them.
- Answers are inspectable in the browser. This is a study tool, not a secure examination.
- A practice-mode session is not restored after a refresh (answers already checked are recorded).
- The practice page loads the whole bank. Split it per domain before the bank grows to several hundred questions.
- Progress does not sync between devices.

## Pre-launch checklist

- [ ] Choose the final name and domain and check trademark and domain availability.
- [ ] Set `NEXT_PUBLIC_SITE_URL` and a contact email or URL.
- [ ] Have a subject expert review all questions and study guides.
- [ ] Re-check exam facts against the current official guide and update `lastVerified`.
- [ ] Review Privacy Policy and Terms (search `OWNER-REVIEW`): operator identity, jurisdiction, hosting provider.
- [ ] Configure consent before enabling ads or analytics.
- [ ] Submit the sitemap in Search Console.
- [ ] Run Lighthouse on the deployed site.
