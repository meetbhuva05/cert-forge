import { ContactLink } from "@/components/layout/contact-link";
import { ProsePage, proseMetadata } from "@/components/layout/prose-page";

export const metadata = proseMetadata(
  "Question corrections and feedback",
  "How to report an inaccurate or unclear question.",
  "/corrections/",
);

export default function CorrectionsPage() {
  return (
    <ProsePage title="Corrections and feedback" path="/corrections/">
      <p>
        Product behavior changes, and questions can be wrong or become outdated. Reports are welcome through{" "}
        <ContactLink />.
      </p>
      <h2>What to include</h2>
      <ul>
        <li>The mock exam or domain, and the first line of the question.</li>
        <li>What you think is wrong: the answer, an explanation, or the wording.</li>
        <li>A link to official documentation that supports the correction.</li>
      </ul>
      <p>
        Please do not send content from a real certification exam. It is confidential under the exam agreement
        and we will not use it.
      </p>
      <h2>What happens next</h2>
      <p>
        A disputed question is checked against current documentation. If it is wrong it is revised with a new
        version number, or withdrawn until it can be verified.
      </p>
    </ProsePage>
  );
}
