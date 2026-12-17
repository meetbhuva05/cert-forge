/**
 * Next.js on Windows writes segment prefetch files as nested folders ("__next.a/b.txt") while the
 * browser requests the flat name ("__next.a.b.txt"). This flattens them. It is a no-op elsewhere.
 */
import { readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

function flatten(parent: string, prefix: string, dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) flatten(parent, `${prefix}.${entry.name}`, path);
    else renameSync(path, join(parent, `${prefix}.${entry.name}`));
  }
}

export function flattenSegmentFiles(root: string): number {
  let count = 0;
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(root, entry.name);
    if (entry.name.startsWith("__next.")) {
      flatten(root, entry.name, path);
      rmSync(path, { recursive: true });
      count += 1;
    } else count += flattenSegmentFiles(path);
  }
  return count;
}
