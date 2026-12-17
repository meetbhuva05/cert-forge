import { ProsePage, proseMetadata } from "@/components/layout/prose-page";

export const metadata = proseMetadata(
  "Editorial policy",
  "How questions and study guides are written, checked and published.",
  "/editorial-policy/",
);

export default function EditorialPolicyPage() {
  return (
    <ProsePage title="Editorial policy" path="/editorial-policy/">
      <h2>Originality</h2>
      <p>
        All questions are original. We do not use leaked questions, exam dumps or recalled exam content, and
        we never claim a question appeared on a real exam.
      </p>
      <h2>Sources</h2>
      <p>
        Exam facts come from the certification provider&apos;s own exam guide. Technical claims are checked
        against official documentation, which each question links to. Some design-judgment questions rest on
        general architecture practice; their links give background rather than stating the answer.
      </p>
      <h2>Authoring and review</h2>
      <p>
        Current material was drafted with AI assistance and checked against documentation by the same
        AI-assisted process. It has not yet had a second review by an independent human expert. Treat it as
        study material, not as an authoritative statement of product behavior.
      </p>
      <h2>Statuses</h2>
      <p>
        Content moves from draft to reviewed to published. Only published content appears on the site, and
        each item records when it was last reviewed.
      </p>
      <h2>Advertising</h2>
      <p>
        If advertising is shown, it is labelled, kept away from answer controls, never shown inside a timed
        exam, and has no influence on content.
      </p>
    </ProsePage>
  );
}
