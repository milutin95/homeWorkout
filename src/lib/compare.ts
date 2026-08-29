export type SetLike = { weight: number | null; reps: number | null; done: boolean };
export type BadgeView = { text: string; kind: 'new' | 'prev' | 'better' | 'same' | 'worse' };
export type Delta = { text: string; kind: 'up' | 'down' | 'eq' | 'none' };

export function compareSets(prevWeight: number | null, currWeight: number | null): Delta {
  if (prevWeight == null || currWeight == null) return { text: '', kind: 'none' };
  const d = currWeight - prevWeight;
  if (d > 0) return { text: `+${d.toFixed(1)}`, kind: 'up' };
  if (d < 0) return { text: d.toFixed(1), kind: 'down' };
  return { text: '=', kind: 'eq' };
}

function maxWeight(sets: SetLike[]): number | null {
  const ws = sets.map((s) => s.weight).filter((w): w is number => w != null);
  return ws.length ? Math.max(...ws) : null;
}

export function exerciseBadge(prev: SetLike[] | null, curr: SetLike[]): BadgeView {
  const pm = prev ? maxWeight(prev) : null;
  if (pm == null) return { text: 'Nova', kind: 'new' };
  const cm = maxWeight(curr);
  if (cm == null) return { text: `Preth: ${pm}kg`, kind: 'prev' };
  if (cm > pm) return { text: `↑ ${cm}kg`, kind: 'better' };
  if (cm < pm) return { text: `↓ ${cm}kg`, kind: 'worse' };
  return { text: `= ${cm}kg`, kind: 'same' };
}

export function formatPrevSet(prev: SetLike | null, isWeighted: boolean): string {
  if (!prev) return '—';
  const reps = prev.reps ?? '?';
  if (isWeighted) return `+${prev.weight ?? 0}kg×${reps}`;
  return `${prev.weight ?? '?'}kg×${reps}`;
}
