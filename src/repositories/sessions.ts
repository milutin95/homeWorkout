import { and, asc, desc, eq, inArray, isNull, isNotNull } from 'drizzle-orm';
import { sessions, sessionExercises, sessionSets, Session, SessionExercise, SessionSet } from '../db/schema';
import type { Db } from '../db/types';
import { getDayDetail, getPlanExerciseCounts } from './plans';
import { newId } from '../lib/ids';
import { nowIso } from '../lib/time';

export type SessionDetail = Session & { exercises: (SessionExercise & { sets: SessionSet[] })[] };

function loadDetail(db: Db, session: Session): SessionDetail {
  const exs = db.select().from(sessionExercises)
    .where(and(eq(sessionExercises.sessionId, session.id), isNull(sessionExercises.deletedAt)))
    .orderBy(asc(sessionExercises.sortOrder)).all();
  const exIds = exs.map((e) => e.id);
  const sets = exIds.length
    ? db.select().from(sessionSets).where(and(inArray(sessionSets.sessionExerciseId, exIds), isNull(sessionSets.deletedAt))).orderBy(asc(sessionSets.setIndex)).all()
    : [];
  return { ...session, exercises: exs.map((e) => ({ ...e, sets: sets.filter((s) => s.sessionExerciseId === e.id) })) };
}

export function getOpenSession(db: Db, dayId: string): SessionDetail | null {
  const s = db.select().from(sessions)
    .where(and(eq(sessions.dayId, dayId), isNull(sessions.completedAt), isNull(sessions.deletedAt))).get();
  return s ? loadDetail(db, s) : null;
}

export function getOrCreateOpenSession(db: Db, dayId: string): SessionDetail {
  const existing = getOpenSession(db, dayId);
  if (existing) return existing;
  const day = getDayDetail(db, dayId);
  if (!day) throw new Error(`Dan ne postoji: ${dayId}`);
  const ts = nowIso();
  const sessionId = newId();
  db.transaction((tx) => {
    tx.insert(sessions).values({ id: sessionId, planId: day.planId, dayId, dayTitleSnapshot: day.title, startedAt: ts, createdAt: ts, updatedAt: ts }).run();
    let order = 0;
    for (const b of day.blocks) {
      for (const e of b.exercises) {
        const seId = newId();
        tx.insert(sessionExercises).values({
          id: seId, sessionId, exerciseId: e.id, nameSnapshot: e.name, isWeightedSnapshot: e.isWeighted,
          restSecSnapshot: e.restSec, sortOrder: order++, createdAt: ts, updatedAt: ts,
        }).run();
        for (let i = 0; i < e.setCount; i++) {
          tx.insert(sessionSets).values({ id: newId(), sessionExerciseId: seId, setIndex: i, createdAt: ts, updatedAt: ts }).run();
        }
      }
    }
  });
  return getOpenSession(db, dayId)!;
}

export function updateSet(db: Db, setId: string, patch: { weight?: number | null; reps?: number | null; done?: boolean }): void {
  db.update(sessionSets).set({ ...patch, updatedAt: nowIso() }).where(eq(sessionSets.id, setId)).run();
}

export function setExerciseDone(db: Db, sessionExerciseId: string, done: boolean): void {
  db.update(sessionExercises).set({ done, updatedAt: nowIso() }).where(eq(sessionExercises.id, sessionExerciseId)).run();
}

export function setAllSetsDone(db: Db, sessionExerciseId: string): void {
  const ts = nowIso();
  db.transaction((tx) => {
    tx.update(sessionSets).set({ done: true, updatedAt: ts }).where(eq(sessionSets.sessionExerciseId, sessionExerciseId)).run();
    tx.update(sessionExercises).set({ done: true, updatedAt: ts }).where(eq(sessionExercises.id, sessionExerciseId)).run();
  });
}

export function updateExerciseNote(db: Db, sessionExerciseId: string, note: string): void {
  db.update(sessionExercises).set({ note, updatedAt: nowIso() }).where(eq(sessionExercises.id, sessionExerciseId)).run();
}

export function completeSession(db: Db, sessionId: string): void {
  const ts = nowIso();
  db.update(sessions).set({ completedAt: ts, updatedAt: ts }).where(eq(sessions.id, sessionId)).run();
}

export function discardOpenSession(db: Db, dayId: string): void {
  const open = getOpenSession(db, dayId);
  if (!open) return;
  const exIds = open.exercises.map((e) => e.id);
  db.transaction((tx) => {
    if (exIds.length) tx.delete(sessionSets).where(inArray(sessionSets.sessionExerciseId, exIds)).run();
    tx.delete(sessionExercises).where(eq(sessionExercises.sessionId, open.id)).run();
    tx.delete(sessions).where(eq(sessions.id, open.id)).run();
  });
}

export function getPreviousSets(db: Db, dayId: string, exerciseId: string, nameFallback: string): SessionSet[] | null {
  const completed = db.select().from(sessions)
    .where(and(eq(sessions.dayId, dayId), isNotNull(sessions.completedAt), isNull(sessions.deletedAt)))
    .orderBy(desc(sessions.completedAt)).all();
  for (const s of completed) {
    const exs = db.select().from(sessionExercises)
      .where(and(eq(sessionExercises.sessionId, s.id), isNull(sessionExercises.deletedAt))).all();
    const match = exs.find((e) => e.exerciseId === exerciseId) ?? exs.find((e) => e.nameSnapshot === nameFallback);
    if (match) {
      return db.select().from(sessionSets)
        .where(and(eq(sessionSets.sessionExerciseId, match.id), isNull(sessionSets.deletedAt)))
        .orderBy(asc(sessionSets.setIndex)).all();
    }
  }
  return null;
}

export function getPlanProgress(db: Db, planId: string): { dayId: string; done: number; total: number }[] {
  return getPlanExerciseCounts(db, planId).map(({ dayId, total }) => {
    const open = getOpenSession(db, dayId);
    if (!open) return { dayId, done: 0, total };
    return { dayId, done: open.exercises.filter((e) => e.done).length, total: open.exercises.length };
  });
}
