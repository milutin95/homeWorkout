export function dayProgress(doneFlags: boolean[]) {
  const total = doneFlags.length;
  const done = doneFlags.filter(Boolean).length;
  return { done, total, ratio: total ? done / total : 0, complete: total > 0 && done === total };
}
