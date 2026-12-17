# Authoring and review

## Writing

1. Pick an objective from `domains.json` that is under-covered for its weight.
2. Write the scenario constraint that decides the answer before writing options.
3. Make every distractor something a competent architect might propose. Avoid giveaways such as the correct option being much longer than the rest.
4. Explain each option, then state the general principle in `why`.
5. Cite official documentation from `refs.ts`. Fetch new pages before adding them.
6. Save as `status: "draft"`.

## Review (someone other than the author)

- Is exactly the intended set of options defensible?
- Is every technical claim true in today's documentation?
- Is the wording unambiguous and free of clues?
- Is it original?

Pass: set `status: "reviewed"` and `lastReviewed`. Publish: set `status: "published"` and add it to an exam if wanted. Drafts and reviewed items are not shown on the site.

## Re-review

Re-check published items when a model, API or product feature they rely on changes, and at least when the exam guide version changes.

## Current state (2026-12-17)

| Exam   | Guide           | Questions | Mock exams               |
| ------ | --------------- | --------- | ------------------------ |
| CCAR-P | 1.1, 2026-12-07 | 70        | half length, full length |
| CCAO-F | 1.1, 2026-12-07 | 14        | diagnostic               |
| CCDV-F | 1.1, 2026-12-07 | 15        | diagnostic               |
| CCDV-P | 1.0, 2026-11    | 14        | diagnostic               |
| CCAR-F | 1.1, 2026-11    | 12        | diagnostic               |

The guides for the four additional exams were downloaded from links found on third-party pages (Anthropic's certification pages refused automated access). Confirm on the Partner Academy that each is current before launch.

All questions are AI-drafted and have had no independent human review. Reference links resolve, but not every page was re-read for every item; reviewers must check each claim against its source. Guides' sample questions were used only to avoid overlap: keep it that way.

## Reaching the targets

One 70-item CCAR-P exam without reuse needs 35 more questions, and ten need 700. For the other four, write to each blueprint's weights until a full-length exam is possible.
