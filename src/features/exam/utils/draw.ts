/** Drawing a fresh, balanced exam from the published question bank. Pure functions so they can be tested. */

interface PoolQuestion {
  id: string;
  domainId: string;
}

interface DomainWeight {
  id: string;
  weight: number;
}

/**
 * How many questions each domain gets: proportional to its exam weight (largest remainder),
 * never more than the domain has published. Leftovers go to domains that still have room.
 */
export function allocate(
  domains: DomainWeight[],
  count: number,
  available: Record<string, number>,
): Record<string, number> {
  const caps = domains.map((d) => available[d.id] ?? 0);
  const target = Math.min(
    count,
    caps.reduce((a, b) => a + b, 0),
  );
  const total = domains.reduce((sum, d) => sum + d.weight, 0) || 1;
  const exact = domains.map((d) => (target * d.weight) / total);
  const quota = exact.map((x, i) => Math.min(Math.floor(x), caps[i]!));
  let left = target - quota.reduce((a, b) => a + b, 0);
  const order = domains
    .map((_, i) => i)
    .sort((a, b) => exact[b]! - Math.floor(exact[b]!) - (exact[a]! - Math.floor(exact[a]!)));
  while (left > 0) {
    let moved = false;
    for (const i of order) {
      if (left > 0 && quota[i]! < caps[i]!) {
        quota[i]!++;
        left--;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return Object.fromEntries(domains.map((d, i) => [d.id, quota[i]!]));
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/**
 * Picks `count` questions that follow the domain weighting. Inside a domain, questions the
 * learner has never seen come first, then those seen longest ago; ties are broken at random,
 * so repeated starts differ as long as the bank holds more than one exam's worth.
 *
 * `lastSeen` maps a question id to the time it last appeared in a submitted exam.
 */
export function drawBalanced(
  pool: PoolQuestion[],
  domains: DomainWeight[],
  count: number,
  lastSeen: ReadonlyMap<string, number> = new Map(),
  random: () => number = Math.random,
): string[] {
  const byDomain = new Map<string, PoolQuestion[]>();
  for (const q of pool) byDomain.set(q.domainId, [...(byDomain.get(q.domainId) ?? []), q]);
  const available = Object.fromEntries(domains.map((d) => [d.id, byDomain.get(d.id)?.length ?? 0]));
  const quota = allocate(domains, count, available);
  const picked = domains.flatMap((d) => {
    const ranked = shuffled(byDomain.get(d.id) ?? [], random).sort(
      (a, b) => (lastSeen.get(a.id) ?? -1) - (lastSeen.get(b.id) ?? -1),
    );
    return ranked.slice(0, quota[d.id]).map((q) => q.id);
  });
  return shuffled(picked, random);
}

/** The latest submission time for every question the learner has been asked in this certification. */
export function lastSeenFrom(
  attempts: { certId: string; submittedAt: number; questionIds: string[] }[],
  certId: string,
): Map<string, number> {
  const seen = new Map<string, number>();
  for (const attempt of attempts) {
    if (attempt.certId !== certId) continue;
    for (const id of attempt.questionIds) seen.set(id, Math.max(seen.get(id) ?? -1, attempt.submittedAt));
  }
  return seen;
}
