import { plans, days, blocks, exercises } from './schema';
import type { Db } from './types';
import { REFERENCE_PLAN, ReferencePlan } from './reference-plan';
import { newId } from '../lib/ids';
import { nowIso } from '../lib/time';

export function seedReferencePlan(db: Db): void {
  const existing = db.select({ id: plans.id }).from(plans).all();
  if (existing.length > 0) return;
  insertPlan(db, REFERENCE_PLAN, true);
}

export function insertPlan(db: Db, ref: ReferencePlan, isActive: boolean): string {
  const ts = nowIso();
  const planId = newId();
  db.transaction((tx) => {
    tx.insert(plans).values({ id: planId, name: ref.name, isActive, createdAt: ts, updatedAt: ts }).run();
    ref.days.forEach((d, di) => {
      const dayId = newId();
      tx.insert(days).values({ id: dayId, planId, label: d.label, title: d.title, subtitle: d.subtitle, color: d.color, sortOrder: di, createdAt: ts, updatedAt: ts }).run();
      d.blocks.forEach((b, bi) => {
        const blockId = newId();
        tx.insert(blocks).values({ id: blockId, dayId, label: b.label, color: b.color, restLabel: b.restLabel, sortOrder: bi, createdAt: ts, updatedAt: ts }).run();
        b.exercises.forEach((e, ei) => {
          tx.insert(exercises).values({
            id: newId(), blockId, name: e.name, setCount: e.sets, repRangeMin: e.repMin, repRangeMax: e.repMax,
            rir: e.rir, restSec: e.restSec, isWeighted: e.weighted ?? false, sortOrder: ei, createdAt: ts, updatedAt: ts,
          }).run();
        });
      });
    });
  });
  return planId;
}
