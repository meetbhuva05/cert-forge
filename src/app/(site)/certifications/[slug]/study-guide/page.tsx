import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page";
import { certifications, certPath, getCertification } from "@/features/certifications/catalog";
import { DomainTable, GuideList } from "@/features/certifications/sections";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => certifications.map((c) => ({ slug: c.certification.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { certification: c, studyGuides } = getCertification((await params).slug);
  return pageMetadata({
    index: studyGuides.length > 0,
    title: `${c.shortName} study guide`,
    description: `Free ${c.code} study guides covering ${c.focus}.`,
    path: `${certPath(c.slug)}study-guide/`,
  });
}

export default async function StudyGuideIndex({ params }: Props) {
  const content = getCertification((await params).slug);
  const { certification: c } = content;
  const base = certPath(c.slug);
  return (
    <>
      <PageHeader
        crumbs={[
          { name: "Certifications", path: "/certifications/" },
          { name: c.shortName, path: base },
          { name: "Study guide", path: `${base}study-guide/` },
        ]}
        title={`${c.code} study guide`}
        lead="Focused guides on the trade-offs the blueprint asks you to reason about. More topics are added only when they are written and reviewed."
      />
      <div className="container-page space-y-10 py-10">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Guides</h2>
          <GuideList content={content} />
        </section>
        <section>
          <h2 className="mb-4 text-xl font-semibold">Exam domains</h2>
          <DomainTable content={content} />
        </section>
      </div>
    </>
  );
}
