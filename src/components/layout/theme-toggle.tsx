"use client";

import { Moon, Sun } from "lucide-react";

export const THEME_KEY = "certforge.theme";

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      className="grid size-10 place-items-center rounded-md hover:bg-subtle"
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
    >
      <Moon aria-hidden="true" className="size-4.5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden size-4.5 dark:block" />
    </button>
  );
}
