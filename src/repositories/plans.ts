import { and, asc, eq, isNull, inArray } from 'drizzle-orm';
import { plans, days, blocks, exercises, Plan, Day, Block, Exercise } from '../db/schema';
import type { Db } from '../db/types';

export type DayDetail = Day & { blocks: (Block & { exercises: Exercise[] })[] };

export function getActivePlan(db: Db): Plan | null {
  return db.select().from(plans).where(and(eq(plans.isActive, true), isNull(plans.deletedAt))).get() ?? null;
}

export function getDaysForPlan(db: Db, planId: string): Day[] {
  return db.select().from(days).where(and(eq(days.planId, planId), isNull(days.deletedAt))).orderBy(asc(days.sortOrder)).all();
}

export function getDayDetail(db: Db, dayId: string): DayDetail | null {
  const day = db.select().from(days).where(and(eq(days.id, dayId), isNull(days.deletedAt))).get();
  if (!day) return null;
  const dayBlocks = db.select().from(blocks).where(and(eq(blocks.dayId, dayId), isNull(blocks.deletedAt))).orderBy(asc(blocks.sortOrder)).all();
  const blockIds = dayBlocks.map((b) => b.id);
  const allEx = blockIds.length
    ? db.select().from(exercises).where(and(inArray(exercises.blockId, blockIds), isNull(exercises.deletedAt))).orderBy(asc(exercises.sortOrder)).all()
    : [];
  return { ...day, blocks: dayBlocks.map((b) => ({ ...b, exercises: allEx.filter((e) => e.blockId === b.id) })) };
}

export function getPlanExerciseCounts(db: Db, planId: string): { dayId: string; total: number }[] {
  return getDaysForPlan(db, planId).map((d) => {
    const detail = getDayDetail(db, d.id)!;
    return { dayId: d.id, total: detail.blocks.reduce((n, b) => n + b.exercises.length, 0) };
  });
}
