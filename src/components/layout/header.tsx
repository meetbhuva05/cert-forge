"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { button } from "@/components/ui/button";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/certifications/", label: "Certifications" },
  { href: "/mock-exams/", label: "Mock Exams" },
  { href: "/study-guides/", label: "Study Guides" },
  { href: "/practice-questions/", label: "Practice Questions" },
  { href: "/dashboard/", label: "Dashboard" },
];

export function Header({ startHref }: { startHref: string }) {
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname; // navigating closes the menu
  const item = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      onClick={() => setOpenFor(null)}
      className="rounded-md px-3 py-2 text-sm text-muted hover:bg-subtle hover:text-fg aria-[current=page]:font-medium aria-[current=page]:text-fg"
    >
      {label}
    </Link>
  );
  return (
    <header
      className="sticky top-0 z-30 border-b border-line bg-surface"
      onKeyDown={(e) => e.key === "Escape" && setOpenFor(null)}
    >
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => item(l.href, l.label))}
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href={startHref} className={button("primary", "sm", "max-sm:hidden")}>
            Start Practicing
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-md hover:bg-subtle lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenFor(open ? null : pathname)}
          >
            {open ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="container-page flex flex-col border-t border-line py-3 lg:hidden"
        >
          {links.map((l) => item(l.href, l.label))}
          <Link
            href={startHref}
            onClick={() => setOpenFor(null)}
            className={button("primary", "md", "mt-2 sm:hidden")}
          >
            Start Practicing
          </Link>
        </nav>
      )}
    </header>
  );
}
