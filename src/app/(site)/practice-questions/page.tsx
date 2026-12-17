import type { Metadata } from "next";
import Link from "next/link";
import { button } from "@/components/ui/button";
import { certPath } from "@/features/certifications/catalog";
import { Hub } from "@/features/certifications/hub";
import { DomainTable } from "@/features/certifications/sections";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Free scenario-based certification practice questions",
  description:
    "Untimed practice questions by domain with explanations for every option, including Claude certification scenario-based questions.",
  path: "/practice-questions/",
});

export default function PracticeHub() {
  return (
    <Hub
      title="Practice questions"
      path="/practice-questions/"
      lead="Pick a domain, answer at your own pace and read why each option is right or wrong."
    >
      {(content) => (
        <>
          <Link
            href={`${certPath(content.certification.slug)}practice/`}
            className={button("primary", "md", "mb-4")}
          >
            Start practicing {content.certification.code}
          </Link>
          <DomainTable content={content} />
        </>
      )}
    </Hub>
  );
}
