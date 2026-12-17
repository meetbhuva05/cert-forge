import { emptyProgress, progressSchema, STORAGE_KEY, STORAGE_VERSION, type Progress } from "./schema";

/** Each entry upgrades data from version N to N+1. Add one whenever the schema changes. */
const migrations: Record<number, (data: Record<string, unknown>) => Record<string, unknown>> = {
  // v1 stored bookmarks as an object map and had no practice history.
  1: (data) => ({
    ...data,
    bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : Object.keys((data.bookmarks as object) ?? {}),
    practice: data.practice ?? {},
    version: 2,
  }),
};

export function migrate(raw: unknown): Progress {
  if (!raw || typeof raw !== "object") throw new Error("Not a progress file");
  let data = raw as Record<string, unknown>;
  let version = typeof data.version === "number" ? data.version : NaN;
  if (!Number.isInteger(version) || version < 1) throw new Error("Missing or invalid version");
  if (version > STORAGE_VERSION) throw new Error("This data was written by a newer version of the site");
  while (version < STORAGE_VERSION) {
    data = migrations[version]!(data);
    version += 1;
  }
  return progressSchema.parse(data);
}

export const serialize = (progress: Progress) => JSON.stringify(progress);
export const deserialize = (text: string): Progress => migrate(JSON.parse(text));

export const MAX_IMPORT_BYTES = 2_000_000;

export function parseImport(text: string): { ok: true; progress: Progress } | { ok: false; error: string } {
  if (text.length > MAX_IMPORT_BYTES)
    return { ok: false, error: "The file is too large to be a progress export." };
  try {
    return { ok: true, progress: deserialize(text) };
  } catch {
    return { ok: false, error: "This file is not a valid progress export. Nothing was changed." };
  }
}

export type StorageIssue = "unavailable" | "corrupt" | "quota" | null;

function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function loadProgress(): { progress: Progress; issue: StorageIssue } {
  const storage = getStorage();
  if (!storage) return { progress: emptyProgress(), issue: "unavailable" };
  let text: string | null;
  try {
    text = storage.getItem(STORAGE_KEY);
  } catch {
    return { progress: emptyProgress(), issue: "unavailable" };
  }
  if (text === null) return { progress: emptyProgress(), issue: null };
  try {
    return { progress: deserialize(text), issue: null };
  } catch {
    // Keep the unreadable data aside instead of overwriting it.
    try {
      storage.setItem(`${STORAGE_KEY}.corrupt`, text);
    } catch {}
    return { progress: emptyProgress(), issue: "corrupt" };
  }
}

export function saveProgress(progress: Progress): StorageIssue {
  const storage = getStorage();
  if (!storage) return "unavailable";
  try {
    storage.setItem(STORAGE_KEY, serialize(progress));
    return null;
  } catch {
    return "quota";
  }
}
