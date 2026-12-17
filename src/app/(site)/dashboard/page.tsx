import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page";
import { certifications } from "@/features/certifications/catalog";
import { DashboardApp } from "@/features/dashboard/dashboard-app";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Your dashboard",
  description: "Your locally stored practice progress.",
  path: "/dashboard/",
  index: false,
});

export default function DashboardPage() {
  const data = certifications.map(({ certification, domains, exams, questions }) => ({
    id: certification.id,
    slug: certification.slug,
    name: certification.name,
    domains: domains.map(({ id, name }) => ({ id, name })),
    exams: exams.map(({ id, title }) => ({ id, title })),
    questions: questions.map(({ id, prompt }) => ({ id, prompt })),
  }));
  return (
    <>
      <PageHeader title="Dashboard" lead="Saved in this browser only. No account, no synchronization." />
      <div className="container-page">
        <DashboardApp certifications={data} />
      </div>
    </>
  );
}
