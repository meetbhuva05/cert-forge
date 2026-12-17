import { ProsePage, proseMetadata } from "@/components/layout/prose-page";
import { site } from "@/config/site";

export const metadata = proseMetadata("Disclaimer", "Independence and accuracy disclaimer.", "/disclaimer/");

export default function DisclaimerPage() {
  return (
    <ProsePage title="Disclaimer" path="/disclaimer/">
      <p>{site.disclaimer}</p>
      <h2>No real exam content</h2>
      <p>Practice questions are not actual exam questions and are not taken from any real exam.</p>
      <h2>Scores</h2>
      <p>
        Scores shown here are raw practice percentages. They are not scaled scores and do not guarantee or
        predict passing.
      </p>
      <h2>Trademarks</h2>
      <p>
        Claude and Anthropic are trademarks of Anthropic. Other names belong to their owners and are used only
        to identify the certifications discussed.
      </p>
    </ProsePage>
  );
}
