import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/page";
import { pageMetadata } from "@/lib/seo/metadata";

export const proseMetadata = (title: string, description: string, path: string): Metadata =>
  pageMetadata({ title, description, path });

export function ProsePage({
  title,
  path,
  lead,
  children,
}: {
  title: string;
  path: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHeader crumbs={[{ name: title, path }]} title={title} lead={lead} />
      <div className="container-page">
        <div className="max-w-2xl py-10 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-1.5 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </>
  );
}
