"use client";

import { Download, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { MAX_IMPORT_BYTES, parseImport, serialize } from "@/lib/storage/storage";
import type { Progress } from "@/lib/storage/schema";
import { percentOf, type Tally } from "@/lib/scoring/score";
import { useHydratedProgress, useProgressStore } from "@/features/exam/store/progress-store";
import { Performance } from "@/features/results/performance";

export interface DashboardCertification {
  id: string;
  slug: string;
  name: string;
  domains: { id: string; name: string }[];
  exams: { id: string; title: string }[];
  questions: { id: string; prompt: string }[];
}

export function DashboardApp({ certifications }: { certifications: DashboardCertification[] }) {
  const hydrated = useHydratedProgress();
  const progress = useProgressStore((s) => s.progress);
  const issue = useProgressStore((s) => s.issue);
  const { replaceProgress, clear, toggleBookmark } = useProgressStore.getState();
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState<"clear" | Progress | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!hydrated)
    return (
      <p role="status" className="py-10 text-muted">
        Loading your progress…
      </p>
    );

  const certOf = (id: string) => certifications.find((c) => c.id === id);
  const examTitle = (certId: string, examId: string) =>
    certOf(certId)?.exams.find((e) => e.id === examId)?.title ?? examId;
  const examHref = (certId: string, examId: string, tail: string) =>
    `/certifications/${certOf(certId)?.slug}/mock-exams/${examId}/${tail}`;

  const sessions = Object.values(progress.sessions).filter((s) => certOf(s.certId));
  const attempts = progress.attempts.filter((a) => certOf(a.certId));
  const answeredInExams = attempts.reduce((sum, a) => sum + a.summary.total - a.summary.unanswered, 0);
  const practiceCount = Object.values(progress.practice).reduce((sum, p) => sum + p.times, 0);
  const scores = attempts.map((a) => a.summary.percent);

  const domainTallies = new Map<string, Tally>();
  const addTo = (key: string, correct: number, total: number) => {
    const t = domainTallies.get(key) ?? { correct: 0, total: 0 };
    domainTallies.set(key, { correct: t.correct + correct, total: t.total + total });
  };
  for (const a of attempts)
    for (const [d, t] of Object.entries(a.summary.byDomain)) addTo(`${a.certId}:${d}`, t.correct, t.total);
  for (const p of Object.values(progress.practice)) addTo(`${p.certId}:${p.domainId}`, p.correct ? 1 : 0, 1);

  const activity = [
    ...attempts.map((a) => ({
      key: a.id,
      at: a.submittedAt,
      text: `${examTitle(a.certId, a.examId)}: ${a.summary.percent}%`,
      href: examHref(a.certId, a.examId, `results/?attempt=${a.id}`),
    })),
    ...Object.entries(progress.practice).map(([id, p]) => ({
      key: id,
      at: p.answeredAt,
      text: `Practice question answered ${p.correct ? "correctly" : "incorrectly"}`,
      href: `/certifications/${certOf(p.certId)?.slug}/practice/?domain=${p.domainId}`,
    })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 8);

  const bookmarked = certifications.flatMap((c) =>
    c.questions.filter((q) => progress.bookmarks.includes(q.id)).map((q) => ({ ...q, cert: c })),
  );

  const exportFile = () => {
    const url = URL.createObjectURL(new Blob([serialize(progress)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `certforge-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Progress exported.");
  };

  const importFile = async (file: File) => {
    if (file.size > MAX_IMPORT_BYTES) return setMessage("The file is too large to be a progress export.");
    const result = parseImport(await file.text());
    if (!result.ok) return setMessage(result.error);
    setConfirm(result.progress);
  };

  return (
    <div className="py-8">
      {issue && (
        <p role="alert" className="mb-6 rounded-md bg-warn-soft p-3 text-sm text-warn">
          {issue === "corrupt"
            ? "Saved progress could not be read. A copy was kept in browser storage and a new record started."
            : "This browser is not saving progress. Export your data before leaving."}
        </p>
      )}
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Exams attempted", attempts.length + sessions.length],
          ["Exams completed", attempts.length],
          ["Questions answered", answeredInExams + practiceCount],
          [
            "Average practice score",
            scores.length ? `${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%` : "–",
          ],
          ["Best score", scores.length ? `${Math.max(...scores)}%` : "–"],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {sessions.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">In progress</h2>
          <ul className="card mt-3 divide-y divide-line">
            {sessions.map((s) => (
              <li key={s.examId} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <span>
                  {examTitle(s.certId, s.examId)}
                  <span className="block text-sm text-muted">
                    {Object.keys(s.answers).length} of {s.questionIds.length} answered
                  </span>
                </span>
                <a href={examHref(s.certId, s.examId, "session/")} className={button("primary", "sm")}>
                  Resume exam
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {certifications.map((cert) => {
        const rows = cert.domains.flatMap((d) => {
          const t = domainTallies.get(`${cert.id}:${d.id}`);
          return t ? [{ id: d.id, name: d.name, short: d.name.split(/[,&]| and /)[0]!.trim(), ...t }] : [];
        });
        const weak = rows
          .filter((r) => percentOf(r) < 100)
          .sort((a, b) => percentOf(a) - percentOf(b))
          .slice(0, 3);
        return (
          <section key={cert.id} className="mt-8">
            <h2 className="text-lg font-semibold">{cert.name}</h2>
            {rows.length === 0 ? (
              <p className="card mt-3 p-5 text-muted">
                No answers recorded yet.{" "}
                <Link className="link" href={`/certifications/${cert.slug}/practice/`}>
                  Start a practice session
                </Link>{" "}
                or{" "}
                <Link className="link" href={`/certifications/${cert.slug}/mock-exams/`}>
                  take a mock exam
                </Link>
                .
              </p>
            ) : (
              <div className="mt-3 grid gap-4 lg:grid-cols-[2fr_1fr]">
                <Performance caption="Domain performance (mock exams and practice)" rows={rows} />
                <div className="card p-5">
                  <h3 className="font-semibold">Recommended practice</h3>
                  {weak.length === 0 && (
                    <p className="mt-2 text-sm text-muted">Nothing stands out. Try another mock exam.</p>
                  )}
                  <ul className="mt-3 space-y-3 text-sm">
                    {weak.map((r) => (
                      <li key={r.id}>
                        <Link className="link" href={`/certifications/${cert.slug}/practice/?domain=${r.id}`}>
                          {r.name}
                        </Link>
                        <span className="block text-muted">
                          {percentOf(r)}% of {r.total} answers
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        );
      })}

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold">Recent activity</h2>
          {activity.length === 0 && <p className="mt-2 text-sm text-muted">Nothing yet.</p>}
          <ul className="mt-2 divide-y divide-line text-sm">
            {activity.map((a) => (
              <li key={a.key} className="flex justify-between gap-3 py-2">
                <Link href={a.href} className="hover:underline">
                  {a.text}
                </Link>
                <time className="shrink-0 text-muted" dateTime={new Date(a.at).toISOString()}>
                  {new Date(a.at).toLocaleDateString()}
                </time>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="font-semibold">Bookmarked questions</h2>
          {bookmarked.length === 0 && (
            <p className="mt-2 text-sm text-muted">Bookmark questions during practice or review.</p>
          )}
          <ul className="mt-2 divide-y divide-line text-sm">
            {bookmarked.map((q) => (
              <li key={q.id} className="flex items-start justify-between gap-3 py-2">
                <span className="line-clamp-2">{q.prompt}</span>
                <button type="button" className="link shrink-0" onClick={() => toggleBookmark(q.id)}>
                  Remove<span className="sr-only"> bookmark: {q.prompt}</span>
                </button>
              </li>
            ))}
          </ul>
          {bookmarked.length > 0 && (
            <Link
              href={`/certifications/${bookmarked[0]!.cert.slug}/practice/?source=bookmarked`}
              className={button("secondary", "sm", "mt-3")}
            >
              Practice bookmarks
            </Link>
          )}
        </section>
      </div>

      <section className="card mt-8 p-5">
        <h2 className="font-semibold">Your data</h2>
        <p className="mt-1 text-sm text-muted">
          Progress is stored only in this browser. It is not synchronized to other devices, and clearing site
          data removes it.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className={button("secondary")} onClick={exportFile}>
            <Download aria-hidden="true" className="size-4" /> Export progress
          </button>
          <button type="button" className={button("secondary")} onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" className="size-4" /> Import progress
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-label="Progress file to import"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importFile(file);
              e.target.value = "";
            }}
          />
          <button type="button" className={button("danger")} onClick={() => setConfirm("clear")}>
            <Trash2 aria-hidden="true" className="size-4" /> Clear progress
          </button>
        </div>
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      </section>

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === "clear" ? "Clear all progress?" : "Replace your progress?"}
      >
        <p className="mt-3 text-sm">
          {confirm === "clear"
            ? "This permanently removes exam history, sessions, practice records and bookmarks from this browser."
            : "Importing replaces everything currently stored in this browser with the contents of the file."}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className={button("secondary")} onClick={() => setConfirm(null)}>
            Cancel
          </button>
          <button
            type="button"
            className={button(confirm === "clear" ? "danger" : "primary")}
            onClick={() => {
              if (confirm === "clear") {
                clear();
                setMessage("Progress cleared.");
              } else if (confirm) {
                replaceProgress(confirm);
                setMessage("Progress imported.");
              }
              setConfirm(null);
            }}
          >
            {confirm === "clear" ? "Clear everything" : "Replace"}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
