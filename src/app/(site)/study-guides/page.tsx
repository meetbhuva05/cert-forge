import type { Metadata } from "next";
import { Hub } from "@/features/certifications/hub";
import { GuideList } from "@/features/certifications/sections";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Certification study guides",
  description: "Free study guides for the Claude Associate, Developer and Architect certifications.",
  path: "/study-guides/",
});

export default function StudyGuidesHub() {
  return (
    <Hub
      title="Study guides"
      path="/study-guides/"
      lead="Concepts, examples, trade-offs and common mistakes, linked to practice questions."
    >
      {(content) => <GuideList content={content} />}
    </Hub>
  );
}
