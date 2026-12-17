import Link from "next/link";
import { ProsePage, proseMetadata } from "@/components/layout/prose-page";
import { site } from "@/config/site";

export const metadata = proseMetadata(
  "Terms of use",
  "The terms for using the site and its practice material.",
  "/terms/",
);

// OWNER-REVIEW: add the operating entity and governing law, and have these terms checked by a qualified adviser.
export default function TermsPage() {
  return (
    <ProsePage title="Terms of use" path="/terms/" lead="Last updated December 17, 2026.">
      <p>By using {site.name} you agree to these terms.</p>
      <h2>Use of material</h2>
      <p>
        The material is free for your personal study. Do not republish or sell it, or present it as your own
        or as official exam content.
      </p>
      <h2>No warranty</h2>
      <p>
        The site is provided as is. Content may contain errors or become outdated, and availability is not
        guaranteed. Practice results do not predict certification results.
      </p>
      <h2>Not a secure examination system</h2>
      <p>
        Mock exams are for self-study. Questions and answers are delivered to your browser and can be
        inspected.
      </p>
      <h2>Your data</h2>
      <p>
        Progress is stored in your browser and can be lost. See the{" "}
        <Link className="link" href="/privacy-policy/">
          privacy policy
        </Link>
        .
      </p>
      <h2>Liability</h2>
      <p>
        To the extent the law allows, we are not liable for losses arising from use of the site, including
        exam fees or results.
      </p>
      <h2>Changes</h2>
      <p>These terms may change. The date above shows the latest revision.</p>
    </ProsePage>
  );
}
