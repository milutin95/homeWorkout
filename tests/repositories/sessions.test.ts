/** @jest-environment node */
import { eq } from 'drizzle-orm';
import { createTestDb } from '../helpers/testDb';
import { seedReferencePlan } from '../../src/db/seed';
import { exercises } from '../../src/db/schema';
import { getActivePlan, getDaysForPlan, getDayDetail } from '../../src/repositories/plans';
import {
  getOpenSession, getOrCreateOpenSession, updateSet, setExerciseDone, setAllSetsDone, updateExerciseNote,
  completeSession, discardOpenSession, getPreviousSets, getPlanProgress,
} from '../../src/repositories/sessions';

function setup() {
  const db = createTestDb();
  seedReferencePlan(db);
  const plan = getActivePlan(db)!;
  const days = getDaysForPlan(db, plan.id);
  return { db, plan, days, uto: days[0] };
}

test('getOpenSession je null pre kreiranja; getOrCreate pravi sesiju sa snapshotovima i praznim setovima', () => {
  const { db, uto } = setup();
  expect(getOpenSession(db, uto.id)).toBeNull();
  const s = getOrCreateOpenSession(db, uto.id);
  expect(s.completedAt).toBeNull();
  expect(s.dayTitleSnapshot).toBe('TRENING A');
  expect(s.exercises).toHaveLength(6);
  expect(s.exercises[0].nameSnapshot).toBe('Čučanj');
  expect(s.exercises[0].sets).toHaveLength(4);
  expect(s.exercises[0].sets.map((x) => x.setIndex)).toEqual([0, 1, 2, 3]);
  expect(s.exercises[1].isWeightedSnapshot).toBe(true);
  expect(s.exercises[1].restSecSnapshot).toBe(90);
  // idempotentno
  expect(getOrCreateOpenSession(db, uto.id).id).toBe(s.id);
});

test('getOrCreateOpenSession baca za nepostojeći dan', () => {
  const { db } = setup();
  expect(() => getOrCreateOpenSession(db, 'nema')).toThrow();
});

test('updateSet, setExerciseDone, setAllSetsDone, updateExerciseNote', () => {
  const { db, uto } = setup();
  const s = getOrCreateOpenSession(db, uto.id);
  const ex = s.exercises[0];
  updateSet(db, ex.sets[0].id, { weight: 60, reps: 8 });
  updateSet(db, ex.sets[0].id, { done: true });
  updateExerciseNote(db, ex.id, 'lagano');
  let after = getOpenSession(db, uto.id)!;
  expect(after.exercises[0].sets[0]).toMatchObject({ weight: 60, reps: 8, done: true });
  expect(after.exercises[0].note).toBe('lagano');
  expect(after.exercises[0].done).toBe(false);

  setExerciseDone(db, ex.id, true);
  expect(getOpenSession(db, uto.id)!.exercises[0].done).toBe(true);

  setAllSetsDone(db, s.exercises[1].id);
  after = getOpenSession(db, uto.id)!;
  expect(after.exercises[1].done).toBe(true);
  expect(after.exercises[1].sets.every((x) => x.done)).toBe(true);
});

test('completeSession zatvara sesiju; sledeći getOrCreate pravi novu; getPreviousSets vraća zatvorenu', () => {
  const { db, uto } = setup();
  const s1 = getOrCreateOpenSession(db, uto.id);
  updateSet(db, s1.exercises[0].sets[0].id, { weight: 60, reps: 8, done: true });
  completeSession(db, s1.id);
  expect(getOpenSession(db, uto.id)).toBeNull();

  const s2 = getOrCreateOpenSession(db, uto.id);
  expect(s2.id).not.toBe(s1.id);
  const exId = s2.exercises[0].exerciseId;
  const prev = getPreviousSets(db, uto.id, exId, 'Čučanj')!;
  expect(prev).toHaveLength(4);
  expect(prev[0]).toMatchObject({ weight: 60, reps: 8 });
});

test('getPreviousSets: null bez istorije; fallback po imenu', () => {
  const { db, uto } = setup();
  const s1 = getOrCreateOpenSession(db, uto.id);
  updateSet(db, s1.exercises[0].sets[0].id, { weight: 50 });
  completeSession(db, s1.id);
  expect(getPreviousSets(db, uto.id, 'nepostojeci-id', 'Čučanj')![0].weight).toBe(50);
  expect(getPreviousSets(db, uto.id, 'nepostojeci-id', 'Nema takve')).toBeNull();
});

test('getPreviousSets vraća POSLEDNJU završenu sesiju', () => {
  const { db, uto } = setup();
  const s1 = getOrCreateOpenSession(db, uto.id);
  updateSet(db, s1.exercises[0].sets[0].id, { weight: 50 });
  completeSession(db, s1.id);
  const s2 = getOrCreateOpenSession(db, uto.id);
  updateSet(db, s2.exercises[0].sets[0].id, { weight: 55 });
  completeSession(db, s2.id);
  expect(getPreviousSets(db, uto.id, s2.exercises[0].exerciseId, 'Čučanj')![0].weight).toBe(55);
});

test('discardOpenSession briše otvorenu sesiju, ne dira završene', () => {
  const { db, uto } = setup();
  const s1 = getOrCreateOpenSession(db, uto.id);
  completeSession(db, s1.id);
  getOrCreateOpenSession(db, uto.id);
  discardOpenSession(db, uto.id);
  expect(getOpenSession(db, uto.id)).toBeNull();
  expect(getPreviousSets(db, uto.id, s1.exercises[0].exerciseId, 'Čučanj')).not.toBeNull();
});

test('getPlanProgress: total iz plana bez sesije, done iz otvorene sesije', () => {
  const { db, plan, uto } = setup();
  let p = getPlanProgress(db, plan.id);
  expect(p.map((x) => [x.done, x.total])).toEqual([[0, 6], [0, 5], [0, 7]]);
  const s = getOrCreateOpenSession(db, uto.id);
  setAllSetsDone(db, s.exercises[0].id);
  setAllSetsDone(db, s.exercises[1].id);
  p = getPlanProgress(db, plan.id);
  expect(p[0]).toEqual({ dayId: uto.id, done: 2, total: 6 });
});

test('snapshot: promena imena vežbe u planu ne menja otvorenu sesiju', () => {
  const { db, uto } = setup();
  const s = getOrCreateOpenSession(db, uto.id);
  const detail = getDayDetail(db, uto.id)!;
  const exId = detail.blocks[0].exercises[0].id;
  // direktan update kroz drizzle da simuliramo editor plana (Plan 4)
  db.update(exercises).set({ name: 'Front Squat' }).where(eq(exercises.id, exId)).run();
  expect(getOpenSession(db, uto.id)!.exercises[0].nameSnapshot).toBe('Čučanj');
  expect(s.exercises[0].exerciseId).toBe(exId);
});
