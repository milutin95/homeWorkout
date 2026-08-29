/** @jest-environment node */
import { createTestDb } from '../helpers/testDb';
import { seedReferencePlan } from '../../src/db/seed';
import { getActivePlan, getDaysForPlan, getDayDetail, getPlanExerciseCounts } from '../../src/repositories/plans';

function setup() {
  const db = createTestDb();
  seedReferencePlan(db);
  const plan = getActivePlan(db)!;
  return { db, plan };
}

test('getActivePlan vraća seed-ovani plan', () => {
  const { plan } = setup();
  expect(plan.name).toBe('Kućna teretana');
});

test('getDaysForPlan vraća dane po redu', () => {
  const { db, plan } = setup();
  expect(getDaysForPlan(db, plan.id).map((d) => d.label)).toEqual(['UTO', 'ČET', 'NED']);
});

test('getDayDetail vraća blokove sa vežbama po redu', () => {
  const { db, plan } = setup();
  const day = getDaysForPlan(db, plan.id)[2];
  const detail = getDayDetail(db, day.id)!;
  expect(detail.title).toBe('TRENING C');
  expect(detail.blocks.map((b) => b.label)).toEqual(['A', 'B', 'C', 'D']);
  expect(detail.blocks[3].exercises.map((e) => e.name)).toEqual(['Biceps Pregib', 'Bočno Podizanje']);
});

test('getPlanExerciseCounts broji vežbe po danu', () => {
  const { db, plan } = setup();
  expect(getPlanExerciseCounts(db, plan.id).map((c) => c.total)).toEqual([6, 5, 7]);
});

test('getDayDetail vraća null za nepostojeći dan', () => {
  const { db } = setup();
  expect(getDayDetail(db, 'nema')).toBeNull();
});
