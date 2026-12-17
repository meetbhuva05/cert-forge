import type { Metadata } from "next";
import Link from "next/link";
import { button } from "@/components/ui/button";
import { certPath } from "@/features/certifications/catalog";
import { Hub } from "@/features/certifications/hub";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Free certification mock exams",
  description: "All published timed mock exams, free and without an account.",
  path: "/mock-exams/",
});

export default function MockExamsHub() {
  return (
    <Hub
      title="Mock exams"
      path="/mock-exams/"
      lead="Timed simulations with results by domain. Only published exams are listed."
    >
      {({ certification, exams }) => (
        <ul className="grid gap-4 md:grid-cols-2">
          {exams.length === 0 && <li className="text-muted">No mock exam published yet.</li>}
          {exams.map((e) => (
            <li key={e.id} className="card card-hover flex flex-col p-5">
              <h3 className="font-semibold">{e.title}</h3>
              <p className="mt-1 text-sm text-muted">
                {e.questionCount} questions · {e.durationMinutes} minutes
              </p>
              <p className="mt-2 text-sm leading-relaxed">{e.description}</p>
              <div className="mt-auto flex flex-wrap gap-3 pt-4">
                {/* Plain anchor: a full page load keeps third-party scripts out of the exam. */}
                <a
                  href={`${certPath(certification.slug)}mock-exams/${e.id}/session/`}
                  className={button("primary", "sm")}
                >
                  Start exam<span className="sr-only">: {e.title}</span>
                </a>
                <Link
                  href={`${certPath(certification.slug)}mock-exams/${e.id}/`}
                  className={button("secondary", "sm")}
                >
                  Details<span className="sr-only"> for {e.title}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Hub>
  );
}
