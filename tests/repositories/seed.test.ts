/** @jest-environment node */
import { createTestDb } from '../helpers/testDb';
import { seedReferencePlan } from '../../src/db/seed';
import { plans, days, blocks, exercises } from '../../src/db/schema';

test('seed kreira referentni plan sa 3 dana i 18 vežbi, idempotentno', () => {
  const db = createTestDb();
  seedReferencePlan(db);
  seedReferencePlan(db);

  const allPlans = db.select().from(plans).all();
  expect(allPlans).toHaveLength(1);
  expect(allPlans[0].isActive).toBe(true);
  expect(allPlans[0].name).toBe('Kućna teretana');

  expect(db.select().from(days).all()).toHaveLength(3);
  expect(db.select().from(blocks).all()).toHaveLength(10);
  const ex = db.select().from(exercises).all();
  expect(ex).toHaveLength(18);
  const zgibovi = ex.find((e) => e.name === 'Zgibovi (nadhvat)');
  expect(zgibovi?.isWeighted).toBe(true);
  expect(zgibovi?.setCount).toBe(4);
  expect(zgibovi?.repRangeMin).toBe(6);
  expect(zgibovi?.repRangeMax).toBe(10);
  expect(zgibovi?.restSec).toBe(90);
});
