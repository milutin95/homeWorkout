/** @jest-environment node */
import { eq } from 'drizzle-orm';
import { createTestDb } from '../helpers/testDb';
import { plans } from '../../src/db/schema';
import { newId } from '../../src/lib/ids';
import { nowIso } from '../../src/lib/time';

test('migracije kreiraju tabele i insert/select radi', () => {
  const db = createTestDb();
  const id = newId();
  const ts = nowIso();
  db.insert(plans).values({ id, name: 'Test', isActive: true, createdAt: ts, updatedAt: ts }).run();
  const row = db.select().from(plans).where(eq(plans.id, id)).get();
  expect(row?.name).toBe('Test');
  expect(row?.isActive).toBe(true);
  expect(row?.deletedAt).toBeNull();
});
