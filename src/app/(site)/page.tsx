import { BarChart3, BookOpenCheck, Boxes, Clock, Layers, Target, UserCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ads/ad-slot";
import { JsonLd } from "@/components/seo/json-ld";
import { button } from "@/components/ui/button";
import { Faq, formatDate } from "@/components/ui/page";
import { site } from "@/config/site";
import { certifications, certPath, examPath, upcoming } from "@/features/certifications/catalog";
import { ExamPreview } from "@/features/certifications/exam-preview";
import { CertificationCard, GuideList } from "@/features/certifications/sections";
import { siteJsonLd } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Free Claude Certification Practice Exams and Questions",
  description:
    "Free practice questions, mock exams and study guides for the five Claude certifications: Associate, Developer and Architect.",
  path: "/",
});

const reasons = [
  {
    icon: Boxes,
    title: "Realistic architecture scenarios",
    text: "Questions are built around business requirements and technical constraints, not trivia.",
  },
  {
    icon: Layers,
    title: "Completely free",
    text: "Every mock exam, explanation and study guide is open. There is no paid tier.",
  },
  {
    icon: BookOpenCheck,
    title: "Detailed explanations",
    text: "Learn why the best answer wins and why each alternative falls short, with documentation links.",
  },
  {
    icon: Clock,
    title: "Timed mock exams",
    text: "An absolute-deadline timer, review flags and a question navigator, with progress saved as you go.",
  },
  {
    icon: Target,
    title: "Practice by domain",
    text: "Target the blueprint areas you are weakest in, with feedback after every answer.",
  },
  {
    icon: BarChart3,
    title: "Performance insights",
    text: "See results by domain, difficulty and topic, and get a suggested next session.",
  },
  {
    icon: UserCheck,
    title: "No account required",
    text: "Start immediately. Your progress stays in your own browser.",
  },
];

const steps = [
  ["Select a certification", "See its verified exam format and domain weights."],
  ["Choose a mode", "Untimed practice with instant feedback, or a timed mock exam."],
  ["Answer the questions", "Work through scenarios at your own pace or against the clock."],
  ["Review and find gaps", "Read the explanations and check your weakest domains."],
  ["Practice again", "Retry what you missed until the reasoning is second nature."],
];

const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. All mock exams and study material are free. The site is intended to be supported by advertising, which never appears inside a timed exam.",
  },
  {
    q: "Do I need an account?",
    a: "No. There is nothing to sign up for. Progress is stored in your browser and can be exported as a file.",
  },
  {
    q: "Are these questions from the real exam?",
    a: "No. They are original questions written from public exam blueprints and product documentation.",
  },
  {
    q: "Will a high practice score mean I pass?",
    a: "No practice score can promise that. Use results to find weak areas, not to predict an outcome.",
  },
];

export default function HomePage() {
  const first = certifications[0]!;
  const slug = first.certification.slug;
  const sample =
    first.questions.find((q) => q.id === "ccarp-prompting-claims-structured") ?? first.questions[0]!;
  const scenario = first.scenarios.find((s) => s.id === sample.scenarioId);
  const startHref = first.exams[0] ? `${examPath(slug, first.exams[0].id)}` : certPath(slug);
  const updates = [
    ...first.exams.map((e) => ({
      title: `${e.title}: ${e.questionCount} questions`,
      date: e.updated,
      href: examPath(slug, e.id),
    })),
    ...first.studyGuides.map((g) => ({
      title: g.title,
      date: g.lastReviewed,
      href: `${certPath(slug)}study-guide/${g.slug}/`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <>
      <JsonLd data={siteJsonLd()} />
      <section className="border-b border-line bg-surface">
        <div className="container-page grid items-center gap-10 py-14 lg:grid-cols-[1fr_1.05fr] lg:py-20">
          <div>
            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{site.tagline}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Prepare with realistic scenario-based mock exams, detailed explanations, and performance
              insights — completely free.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={startHref} className={button("primary", "lg")}>
                Start Free Mock Exam
              </Link>
              <Link href="/certifications/" className={button("secondary", "lg")}>
                Explore Certifications
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted">
              {certifications.length} Claude certifications, starting with {first.certification.code}. No
              sign-up.
            </p>
          </div>
          <ExamPreview
            question={sample}
            scenarioTitle={scenario?.title ?? "Sample"}
            label={first.certification.code}
          />
        </div>
      </section>

      <div className="container-page">
        <section className="pt-16">
          <h2 className="text-2xl font-semibold">Available certifications</h2>
          <div className="mt-6 space-y-4">
            {certifications.map((c) => (
              <CertificationCard key={c.certification.id} content={c} />
            ))}
            {upcoming.map((u) => (
              <p key={u.name} className="card border-dashed p-5 text-muted">
                Upcoming, no material yet: {u.name} ({u.provider})
              </p>
            ))}
          </div>
        </section>

        <AdSlot placement="home" />

        <section className="pt-16">
          <h2 className="text-2xl font-semibold">Why use {site.name}?</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map(({ icon: Icon, title, text }) => (
              <li key={title} className="card card-hover p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-soft">
                  <Icon aria-hidden="true" className="size-5 text-accent" />
                </span>
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-16">
          <h2 className="text-2xl font-semibold">How it works</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-5">
            {steps.map(([title, text], i) => (
              <li key={title} className="card p-4">
                <p className="chip chip-accent">Step {i + 1}</p>
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="pt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-semibold">Featured study guides</h2>
            <Link href="/study-guides/" className="link text-sm">
              All study guides
            </Link>
          </div>
          <div className="mt-6">
            <GuideList content={first} limit={4} />
          </div>
        </section>

        <div className="grid gap-12 pt-16 lg:grid-cols-2">
          <section>
            <h2 className="text-2xl font-semibold">Recently updated</h2>
            <ul className="card mt-6 divide-y divide-line">
              {updates.map((u) => (
                <li key={u.href} className="flex justify-between gap-4 p-4 text-sm">
                  <Link href={u.href} className="hover:text-accent hover:underline">
                    {u.title}
                  </Link>
                  <time className="shrink-0 text-muted" dateTime={u.date}>
                    {formatDate(u.date)}
                  </time>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
            <div className="mt-6">
              <Faq items={faqs} />
            </div>
          </section>
        </div>

        <section className="card mt-16 flex flex-wrap items-center justify-between gap-5 p-8">
          <div>
            <h2 className="text-xl font-semibold">Ready to test your judgment?</h2>
            <p className="mt-1 text-muted">Start a timed mock exam, or practice one domain at a time.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={startHref} className={button("primary", "lg")}>
              Start Free Mock Exam
            </Link>
            <Link href={`${certPath(slug)}practice/`} className={button("secondary", "lg")}>
              Practice mode
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
