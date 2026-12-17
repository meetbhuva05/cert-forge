import Link from "next/link";
import { site } from "@/config/site";
import { certifications, certPath } from "@/data/certifications/registry";
import { Logo } from "./logo";

export function Footer() {
  const columns = [
    {
      title: "Prepare",
      links: [
        ...certifications.map((c) => ({
          href: certPath(c.certification.slug),
          label: c.certification.shortName,
        })),
        { href: "/mock-exams/", label: "Mock exams" },
        { href: "/practice-questions/", label: "Practice questions" },
        { href: "/study-guides/", label: "Study guides" },
      ],
    },
    {
      title: "About",
      links: [
        { href: "/about/", label: "About us" },
        { href: "/contact/", label: "Contact" },
        { href: "/editorial-policy/", label: "Editorial policy" },
        { href: "/corrections/", label: "Corrections and feedback" },
      ],
    },
    {
      title: "Legal",
      links: [
        { href: "/privacy-policy/", label: "Privacy policy" },
        { href: "/terms/", label: "Terms of use" },
        { href: "/disclaimer/", label: "Disclaimer" },
      ],
    },
  ];
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">{site.description}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-sm font-semibold">{column.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-muted hover:text-fg hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="container-page py-5 text-xs leading-relaxed text-muted">{site.disclaimer}</p>
      </div>
    </footer>
  );
}
