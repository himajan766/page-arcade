// Progress + mastery in browser storage. Mastery is per concept: right answers raise it, wrong ones lower it.
export interface Progress {
  scenesDone: string[];
  bossesBeaten: string[];   // town ids, plus 'final'
  mastery: Record<string, number>; // concept id → -3..3
}

const KEY = 'page-arcade:progress:';
const empty = (): Progress => ({ scenesDone: [], bossesBeaten: [], mastery: {} });

export function load(packId: string): Progress {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY + packId) ?? '{}') };
  } catch {
    return empty();
  }
}

export function save(packId: string, p: Progress) {
  localStorage.setItem(KEY + packId, JSON.stringify(p));
}

export function scoreAnswer(p: Progress, concept: string, correct: boolean): Progress {
  const m = Math.max(-3, Math.min(3, (p.mastery[concept] ?? 0) + (correct ? 1 : -1)));
  return { ...p, mastery: { ...p.mastery, [concept]: m } };
}

// Weakest concepts first; ties keep the original order (stable sort).
export function byWeakness<T extends { concept: string }>(items: T[], p: Progress): T[] {
  return [...items].sort((a, b) => (p.mastery[a.concept] ?? 0) - (p.mastery[b.concept] ?? 0));
}
