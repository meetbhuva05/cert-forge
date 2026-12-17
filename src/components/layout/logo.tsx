import { Layers } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 text-base font-semibold tracking-tight">
      <span className="grid size-7 place-items-center rounded-md bg-accent text-on-accent">
        <Layers aria-hidden="true" className="size-4" />
      </span>
      {site.name}
    </Link>
  );
}
