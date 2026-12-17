import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main
      id="main"
      className="grid min-h-dvh place-content-center justify-items-center gap-4 px-5 text-center"
    >
      <Logo />
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted">The page may have moved, or the address has a typo.</p>
      <div className="flex gap-3">
        <Link href="/" className={button("primary")}>
          Go home
        </Link>
        <Link href="/certifications/" className={button("secondary")}>
          Certifications
        </Link>
      </div>
    </main>
  );
}
