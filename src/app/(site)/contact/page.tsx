import Link from "next/link";
import { ContactLink } from "@/components/layout/contact-link";
import { ProsePage, proseMetadata } from "@/components/layout/prose-page";

export const metadata = proseMetadata("Contact us", "How to reach the team.", "/contact/");

export default function ContactPage() {
  return (
    <ProsePage title="Contact us" path="/contact/">
      <p>
        For questions, privacy requests or content concerns, use <ContactLink />.
      </p>
      <p>
        Reporting a problem with a question? See{" "}
        <Link className="link" href="/corrections/">
          corrections and feedback
        </Link>{" "}
        for what to include.
      </p>
    </ProsePage>
  );
}
