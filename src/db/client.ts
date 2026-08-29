import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';
import type { Db } from './types';

const expoDb = openDatabaseSync('homeworkout.db');
export const db: Db = drizzle(expoDb, { schema });
