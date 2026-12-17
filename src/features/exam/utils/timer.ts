export const createDeadline = (now: number, durationMinutes: number) => now + durationMinutes * 60_000;

/** Always derived from the absolute deadline, so refreshes and throttled tabs cannot extend an exam. */
export const remainingMs = (deadline: number, now: number) => Math.max(0, deadline - now);

export const isExpired = (deadline: number, now: number) => now >= deadline;

export function formatDuration(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}
