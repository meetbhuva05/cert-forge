import type { Metadata } from "next";
import Link from "next/link";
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
            <li key={e.id} className="card p-5">
              <h3 className="font-semibold">
                <Link
                  className="hover:text-accent hover:underline"
                  href={`${certPath(certification.slug)}mock-exams/${e.id}/`}
                >
                  {e.title}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-muted">
                {e.questionCount} questions · {e.durationMinutes} minutes
              </p>
              <p className="mt-2 text-sm leading-relaxed">{e.description}</p>
            </li>
          ))}
        </ul>
      )}
    </Hub>
  );
}
