import Link from "next/link";
import { ProsePage, proseMetadata } from "@/components/layout/prose-page";
import { site } from "@/config/site";

export const metadata = proseMetadata(
  "About us",
  `What ${site.name} is and how its practice material is made.`,
  "/about/",
);

export default function AboutPage() {
  return (
    <ProsePage title="About us" path="/about/">
      <p>
        {site.name} is a free certification preparation site. It exists to help people practice the judgment
        that these certification exams test: choosing between reasonable options under real constraints.
      </p>
      <h2>What we offer</h2>
      <ul>
        <li>Timed mock exams and untimed practice with explanations for every option.</li>
        <li>Study guides linked to official documentation.</li>
        <li>Progress tracking that stays in your browser, with no account.</li>
      </ul>
      <h2>How material is made</h2>
      <p>
        Questions are written from public exam blueprints and product documentation, with AI assistance. Read
        our{" "}
        <Link className="link" href="/editorial-policy/">
          editorial policy
        </Link>{" "}
        for how they are checked and what that checking does not cover.
      </p>
      <h2>Independence</h2>
      <p>{site.disclaimer}</p>
    </ProsePage>
  );
}
