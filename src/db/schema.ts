import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

const base = {
  id: text('id').primaryKey(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
};

export const plans = sqliteTable('plans', {
  ...base,
  name: text('name').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(false),
});

export const days = sqliteTable('days', {
  ...base,
  planId: text('plan_id').notNull().references(() => plans.id),
  label: text('label').notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  color: text('color').notNull(),
  sortOrder: integer('sort_order').notNull(),
});

export const blocks = sqliteTable('blocks', {
  ...base,
  dayId: text('day_id').notNull().references(() => days.id),
  label: text('label').notNull(),
  color: text('color').notNull(),
  restLabel: text('rest_label').notNull().default(''),
  sortOrder: integer('sort_order').notNull(),
});

export const exercises = sqliteTable('exercises', {
  ...base,
  blockId: text('block_id').notNull().references(() => blocks.id),
  name: text('name').notNull(),
  setCount: integer('set_count').notNull(),
  repRangeMin: integer('rep_range_min').notNull(),
  repRangeMax: integer('rep_range_max').notNull(),
  rir: text('rir'),
  restSec: integer('rest_sec').notNull(),
  isWeighted: integer('is_weighted', { mode: 'boolean' }).notNull().default(false),
  sortOrder: integer('sort_order').notNull(),
});

export const sessions = sqliteTable('sessions', {
  ...base,
  planId: text('plan_id').notNull(),
  dayId: text('day_id').notNull(),
  dayTitleSnapshot: text('day_title_snapshot').notNull(),
  startedAt: text('started_at').notNull(),
  completedAt: text('completed_at'),
  notes: text('notes').notNull().default(''),
});

export const sessionExercises = sqliteTable('session_exercises', {
  ...base,
  sessionId: text('session_id').notNull().references(() => sessions.id),
  exerciseId: text('exercise_id').notNull(),
  nameSnapshot: text('name_snapshot').notNull(),
  isWeightedSnapshot: integer('is_weighted_snapshot', { mode: 'boolean' }).notNull(),
  restSecSnapshot: integer('rest_sec_snapshot').notNull(),
  sortOrder: integer('sort_order').notNull(),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
  note: text('note').notNull().default(''),
});

export const sessionSets = sqliteTable('session_sets', {
  ...base,
  sessionExerciseId: text('session_exercise_id').notNull().references(() => sessionExercises.id),
  setIndex: integer('set_index').notNull(),
  weight: real('weight'),
  reps: integer('reps'),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
});

export type Plan = typeof plans.$inferSelect;
export type Day = typeof days.$inferSelect;
export type Block = typeof blocks.$inferSelect;
export type Exercise = typeof exercises.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type SessionExercise = typeof sessionExercises.$inferSelect;
export type SessionSet = typeof sessionSets.$inferSelect;
export type NewPlan = typeof plans.$inferInsert;
export type NewDay = typeof days.$inferInsert;
export type NewBlock = typeof blocks.$inferInsert;
export type NewExercise = typeof exercises.$inferInsert;
