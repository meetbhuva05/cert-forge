import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { certifications, certPath } from "@/data/certifications/registry";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const first = certifications[0]!.certification.slug;
  return (
    <>
      <Header startHref={`${certPath(first)}mock-exams/`} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
