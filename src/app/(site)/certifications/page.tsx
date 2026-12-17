import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page";
import { certifications, upcoming } from "@/features/certifications/catalog";
import { CertificationCard } from "@/features/certifications/sections";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Claude certification preparation",
  description:
    "Free preparation for the Claude Associate, Developer and Architect certifications: exam formats, practice questions, mock exams and study guides.",
  path: "/certifications/",
});

export default function CertificationsPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Certifications", path: "/certifications/" }]}
        title="Certifications"
        lead="Only certifications with published practice material are listed as available."
      />
      <div className="container-page space-y-4 py-10">
        {certifications.map((c) => (
          <CertificationCard key={c.certification.id} content={c} heading="h2" />
        ))}
        {upcoming.map((u) => (
          <p key={u.name} className="card border-dashed p-5 text-muted">
            Upcoming, no material yet: {u.name} ({u.provider})
          </p>
        ))}
      </div>
    </>
  );
}
