import type { Exhibit } from "@/lib/validation/schemas";

export function Exhibits({ items }: { items?: Exhibit[] }) {
  return items?.map((exhibit) => (
    <figure key={exhibit.title} className="mt-4">
      <figcaption className="mb-1.5 text-sm font-semibold">{exhibit.title}</figcaption>
      <pre
        tabIndex={0}
        className="overflow-x-auto whitespace-pre-wrap rounded-md border border-line bg-subtle p-3 font-mono text-[0.8125rem] leading-relaxed"
      >
        {exhibit.content}
      </pre>
    </figure>
  ));
}
