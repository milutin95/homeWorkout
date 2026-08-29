# Plan 1: Skeleton + Trening ekran — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expo (React Native) aplikacija sa SQLite bazom, seed-ovanim planom iz reference i potpuno funkcionalnim ekranom Trening (sesija, unos setova, čekiranje, poređenje sa prethodnim treningom, progress, završetak dana).

**Architecture:** Slojevi `db/` (Drizzle šema + migracije) → `repositories/` (sinhrone čiste funkcije koje primaju `Db`) → `hooks/` (TanStack Query) → `features/` (ekrani, presentational komponente + containeri). Repozitorijumi se testiraju nad in-memory `better-sqlite3` sa istim Drizzle kodom koji app koristi nad `expo-sqlite`. UI stanje (izabrani dan, otvorene kartice, overlay) u Zustand-u.

**Tech Stack:** Expo SDK (latest stable), TypeScript, Expo Router, expo-sqlite + drizzle-orm + drizzle-kit, @tanstack/react-query, zustand, expo-crypto, @expo-google-fonts (Bebas Neue, DM Sans), Jest (jest-expo) + @testing-library/react-native + better-sqlite3.

**Spec:** `docs/superpowers/specs/2026-08-29-home-workout-mobile-design.md` (sekcije 2–5, 7, milestone 1–2 u sekciji 8)

## Status izvršavanja

- **Task 1–10: DONE** (2026-08-29) na branchu `feature/plan-1-skeleton-workout`; `npm test` 40/40, `npx tsc --noEmit` čisto.
- Odstupanja od plana tokom izvršavanja:
  - `@testing-library/react-native` v14: `screen` ne postoji, a `render`/`fireEvent`/`act`/`rerender` su asinhroni — svi testovi koriste `await render(...)` i destrukturirane query-je.
  - `better-sqlite3` zaključan na v11 (v13 nema prebuilt za Node 20 i segfault-uje).
  - Referentni plan ima 18 vežbi (6+5+7), ne 20 — seed test ispravljen na 18.
  - TanStack `mutationFn` mora vraćati Promise → mutacije u `useSession.ts` su `async` wrapperi oko sinhronih repozitorijuma.
- Ručna provera u Expo Go (Task 6/9/10 „ručna provera") NIJE obavljena u headless okruženju — proveriti na uređaju pre merge-a.
- Napomene iz Taska 1: Node 20 daje EBADENGINE upozorenja — instalacija radi; `expo-doctor`/`expo export` vise u headless okruženju — koristiti `npm test` + `npx tsc --noEmit`.

---

## Global Constraints

- Platforma: React Native + Expo; Android je primarni target, iOS mora da se kompajlira ali se ne polira.
- Sve tabele imaju `id` (UUID v4 TEXT), `created_at`, `updated_at` (ISO 8601 string), `deleted_at` (null = aktivno). Svako čitanje filtrira `deleted_at IS NULL`.
- Brisanje je soft delete (upis `deleted_at`), nikad `DELETE` osim za `discardOpenSession` (otvorena sesija nije istorija) i u testovima.
- Repozitorijumi su **sinhrone** funkcije `(db: Db, ...) => T` koje koriste Drizzle sync API (`.all()`, `.get()`, `.run()`), da isti kod radi nad `expo-sqlite` i `better-sqlite3`.
- Greške se ne gutaju: repozitorijumi bacaju; mutacije u hooks-ima hvataju, loguju `console.error` i pokazuju toast/Alert „Nije sačuvano, probaj ponovo".
- Tema: tamna, tokeni iz reference (`#0a0a0f`, `#111118`, `#1a1a24`, `#20202e`, `#2a2a3a`, `#353548`, akcenti `#c8ff00`, `#ff4d6d`, `#00d4ff`, `#ffb700`, tekst `#e8e8f0`, muted `#6b6b80`, done border `#3a6000`). Naslovi Bebas Neue, tekst DM Sans. Tekstovi UI-ja na srpskom (latinica) kao u referenci.
- Sav kod pod `src/`, ekrani (Expo Router) pod `app/`.
- Commit posle svakog taska. Autor commit-a: git config već postavljen u repozitorijumu; dodati trailer `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

---

## File Structure (posle ovog plana)

```
app/
  _layout.tsx                 root: fontovi, DB migracije, QueryClientProvider
  (tabs)/_layout.tsx          tab bar: Trening / Istorija / Planovi
  (tabs)/index.tsx            Trening ekran (WorkoutScreen)
  (tabs)/history.tsx          placeholder „Istorija" (Plan 3)
  (tabs)/plans.tsx            placeholder „Planovi" (Plan 4)
src/
  theme.ts                    boje, fontovi, razmaci
  lib/time.ts                 nowIso(), todayIso(), formatDateSr()
  lib/ids.ts                  newId()
  lib/compare.ts              compareSets(), exerciseBadge()
  lib/progress.ts             dayProgress(), planProgress()
  db/schema.ts                Drizzle tabele + tipovi
  db/types.ts                 type Db
  db/client.ts                expo-sqlite konekcija (samo app)
  db/seed.ts                  seedReferencePlan()
  db/reference-plan.ts        podaci plana iz reference
  repositories/plans.ts       getActivePlan, getDaysForPlan, getDayDetail, getPlanExerciseCounts
  repositories/sessions.ts    getOpenSession, getOrCreateOpenSession, updateSet, setExerciseDone,
                              updateExerciseNote, completeSession, discardOpenSession, getPreviousSets,
                              getPlanProgress
  hooks/queryKeys.ts
  hooks/usePlan.ts            useActivePlan, useDayDetail
  hooks/useSession.ts         useOpenSession, useSessionMutations, usePreviousSets, usePlanProgress
  stores/uiStore.ts           selectedDayId, openCards, completedOverlayTitle
  components/AppText.tsx      Text sa fontom (variant: 'display' | 'body')
  components/Tag.tsx
  components/ProgressBar.tsx
  components/NumberField.tsx  numerički input sa debounce commit-om
  features/workout/WorkoutScreen.tsx
  features/workout/WorkoutHeader.tsx
  features/workout/DayChips.tsx
  features/workout/DayView.tsx
  features/workout/BlockHeader.tsx
  features/workout/ExerciseCard.tsx           presentational
  features/workout/ExerciseCardContainer.tsx  hooks + mutacije
  features/workout/SetRow.tsx
  features/workout/CompleteOverlay.tsx
tests/
  setup.ts                    mock expo-crypto
  helpers/testDb.ts           createTestDb()
  lib/*.test.ts
  repositories/*.test.ts
  components/*.test.tsx
drizzle/                      generisane SQL migracije + migrations.js
drizzle.config.ts
babel.config.js
metro.config.js
jest.config.js
```

---

### Task 1: Scaffold Expo projekta, zavisnosti, Jest

**Files:**
- Create: ceo Expo projekat u korenu (`app/`, `package.json`, `tsconfig.json`, `app.json`…)
- Create: `jest.config.js`, `babel.config.js`, `metro.config.js`, `tests/setup.ts`, `tests/smoke.test.ts`
- Modify: `.gitignore`

**Interfaces:**
- Produces: pokrenut projekat sa `npm test` i `npx expo start`.

- [x] **Step 1: Kreiraj Expo projekat u privremenom folderu i premesti u koren**

Iz foldera `c:/Users/MilutinAgatonovic/workspace`:

```bash
npx create-expo-app@latest hw-tmp --template tabs
```

Zatim premesti sve iz `hw-tmp/` u `homeWorkout/` (osim `.git` ako ga template napravi), i obriši `hw-tmp`. U bash-u:

```bash
cd c:/Users/MilutinAgatonovic/workspace
rm -rf hw-tmp/.git
cp -r hw-tmp/. homeWorkout/
rm -rf hw-tmp
cd homeWorkout
```

Ako `.gitignore` postoji iz template-a, spoji ga sa postojećim tako da sadrži i: `node_modules/`, `.expo/`, `dist/`, `*.log`, `.env*`, `android/`, `ios/`, `coverage/`.

- [x] **Step 2: Očisti template**

Obriši sve što template donosi a nije potrebno: `components/` (template-ove komponente), `constants/`, `hooks/` u korenu, `app/modal.tsx`, `app/+html.tsx`, `app/+not-found.tsx` ako postoje, `assets/images/*` osim `icon.png`, `adaptive-icon.png`, `splash-icon.png`/`splash.png`, `favicon.png`. `app/(tabs)/` ostavi (menja se u Tasku 2). Proveri da `app.json` ima `"scheme"` i `"experiments": { "typedRoutes": true }` — ako nema, dodaj:

```json
{
  "expo": {
    "name": "Kućna teretana",
    "slug": "home-workout",
    "scheme": "homeworkout",
    "userInterfaceStyle": "dark",
    "android": { "package": "com.magatonovic.homeworkout" },
    "plugins": ["expo-router"],
    "experiments": { "typedRoutes": true }
  }
}
```

(Zadrži ostala polja koja template već ima — `version`, `orientation`, `icon`, `splash`, `newArchEnabled` itd.)

- [x] **Step 3: Instaliraj zavisnosti**

```bash
npx expo install expo-sqlite expo-crypto expo-font @expo-google-fonts/bebas-neue @expo-google-fonts/dm-sans
npm install drizzle-orm @tanstack/react-query zustand
npm install -D drizzle-kit better-sqlite3 @types/better-sqlite3 babel-plugin-inline-import jest jest-expo @testing-library/react-native @types/jest
```

- [x] **Step 4: Jest, Babel, Metro konfiguracija**

`jest.config.js`:

```js
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['<rootDir>/tests/setup.ts'],
  testMatch: ['<rootDir>/tests/**/*.test.(ts|tsx)'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|drizzle-orm)',
  ],
};
```

`tests/setup.ts`:

```ts
import { randomUUID } from 'node:crypto';

jest.mock('expo-crypto', () => ({ randomUUID: () => randomUUID() }));
```

`babel.config.js`:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
```

`metro.config.js`:

```js
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.sourceExts.push('sql');
module.exports = config;
```

U `package.json` dodaj skripte:

```json
"test": "jest",
"db:generate": "drizzle-kit generate"
```

- [x] **Step 5: Smoke test**

`tests/smoke.test.ts`:

```ts
test('jest radi', () => {
  expect(1 + 1).toBe(2);
});
```

Run: `npm test`
Expected: PASS, 1 test.

- [x] **Step 6: Proveri da app startuje**

Run: `npx expo start --android` (ili `npx expo start` pa skenirati QR u Expo Go). Očekivano: template ekran se prikazuje bez crvenog ekrana. Prekini sa Ctrl+C.

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: scaffold Expo project with Jest and Drizzle tooling

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: Tema, fontovi, AppText, tab bar skeleton

**Files:**
- Create: `src/theme.ts`, `src/components/AppText.tsx`, `src/components/Tag.tsx`, `src/components/ProgressBar.tsx`
- Modify: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`
- Create: `app/(tabs)/history.tsx`, `app/(tabs)/plans.tsx`
- Test: `tests/components/Tag.test.tsx`

**Interfaces:**
- Produces: `theme` objekat (`colors`, `fonts`, `space`); `<AppText variant="display"|"body" weight="400"|"500"|"700">`; `<Tag color="accent"|"accent2"|"accent3">tekst</Tag>`; `<ProgressBar ratio={0..1} color="#hex" />`.

- [x] **Step 1: Test za Tag**

`tests/components/Tag.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react-native';
import { Tag } from '../../src/components/Tag';

test('Tag prikazuje tekst', () => {
  render(<Tag color="accent">4×6–8</Tag>);
  expect(screen.getByText('4×6–8')).toBeTruthy();
});
```

Run: `npm test -- Tag`
Expected: FAIL — modul ne postoji.

- [x] **Step 2: theme.ts**

```ts
export const colors = {
  bg: '#0a0a0f',
  surface: '#111118',
  surface2: '#1a1a24',
  surface3: '#20202e',
  border: '#2a2a3a',
  border2: '#353548',
  accent: '#c8ff00',
  accent2: '#ff4d6d',
  accent3: '#00d4ff',
  warn: '#ffb700',
  text: '#e8e8f0',
  muted: '#6b6b80',
  doneBorder: '#3a6000',
  black: '#000000',
} as const;

export const fonts = {
  display: 'BebasNeue_400Regular',
  body400: 'DMSans_400Regular',
  body500: 'DMSans_500Medium',
  body700: 'DMSans_700Bold',
} as const;

export const space = { xs: 4, sm: 7, md: 10, lg: 14, xl: 18, xxl: 24 } as const;

export const theme = { colors, fonts, space };
export type AccentKey = 'accent' | 'accent2' | 'accent3' | 'warn';
```

- [x] **Step 3: AppText, Tag, ProgressBar**

`src/components/AppText.tsx`:

```tsx
import { Text, TextProps, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

type Props = TextProps & {
  variant?: 'display' | 'body';
  weight?: '400' | '500' | '700';
  color?: string;
  size?: number;
  spacing?: number;
};

export function AppText({ variant = 'body', weight = '400', color = colors.text, size, spacing, style, ...rest }: Props) {
  const fontFamily =
    variant === 'display' ? fonts.display : weight === '700' ? fonts.body700 : weight === '500' ? fonts.body500 : fonts.body400;
  return (
    <Text
      {...rest}
      style={[styles.base, { fontFamily, color }, size ? { fontSize: size } : null, spacing ? { letterSpacing: spacing } : null, style]}
    />
  );
}

const styles = StyleSheet.create({ base: { fontSize: 14 } });
```

`src/components/Tag.tsx`:

```tsx
import { View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, AccentKey } from '../theme';

const rgba: Record<AccentKey, { bg: string; border: string }> = {
  accent: { bg: 'rgba(200,255,0,0.08)', border: 'rgba(200,255,0,0.18)' },
  accent2: { bg: 'rgba(255,77,109,0.08)', border: 'rgba(255,77,109,0.18)' },
  accent3: { bg: 'rgba(0,212,255,0.08)', border: 'rgba(0,212,255,0.18)' },
  warn: { bg: 'rgba(255,183,0,0.08)', border: 'rgba(255,183,0,0.18)' },
};

export function Tag({ color, children }: { color: AccentKey; children: string }) {
  return (
    <View style={[styles.tag, { backgroundColor: rgba[color].bg, borderColor: rgba[color].border }]}>
      <AppText weight="700" size={10} spacing={0.5} color={colors[color]}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { paddingVertical: 2, paddingHorizontal: 7, borderRadius: 3, borderWidth: 1 },
});
```

`src/components/ProgressBar.tsx`:

```tsx
import { View, StyleSheet } from 'react-native';
import { colors } from '../theme';

export function ProgressBar({ ratio, color, width = 70 }: { ratio: number; color: string; width?: number }) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <View style={[styles.track, { width }]}>
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 2, backgroundColor: colors.border, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});
```

- [x] **Step 4: Root layout sa fontovima i tab bar**

`app/_layout.tsx`:

```tsx
import { useFonts } from 'expo-font';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { colors } from '../src/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ BebasNeue_400Regular, DMSans_400Regular, DMSans_500Medium, DMSans_700Bold });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
```

`app/(tabs)/_layout.tsx`:

```tsx
import { Tabs } from 'expo-router';
import { colors, fonts } from '../../src/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.body700, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase' },
        tabBarIconStyle: { display: 'none' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Trening' }} />
      <Tabs.Screen name="history" options={{ title: 'Istorija' }} />
      <Tabs.Screen name="plans" options={{ title: 'Planovi' }} />
    </Tabs>
  );
}
```

`app/(tabs)/index.tsx` (privremeno, menja se u Tasku 6):

```tsx
import { View } from 'react-native';
import { AppText } from '../../src/components/AppText';
import { colors } from '../../src/theme';

export default function WorkoutTab() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
      <AppText variant="display" size={36} spacing={4} color={colors.accent}>KUĆNA.</AppText>
    </View>
  );
}
```

`app/(tabs)/history.tsx` i `app/(tabs)/plans.tsx` — isti oblik sa tekstom „ISTORIJA" odn. „PLANOVI".

- [x] **Step 5: Test prolazi, app prikazuje tabove**

Run: `npm test -- Tag` → PASS.
Run: `npx expo start` → tri taba, „KUĆNA." u Bebas Neue, tamna pozadina.

- [x] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: theme, fonts, base components and tab skeleton

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 3: Drizzle šema, migracije, test DB harness

**Files:**
- Create: `src/db/schema.ts`, `src/db/types.ts`, `src/db/client.ts`, `drizzle.config.ts`, `tests/helpers/testDb.ts`, `src/lib/ids.ts`, `src/lib/time.ts`
- Create (generisano): `drizzle/0000_*.sql`, `drizzle/migrations.js`, `drizzle/meta/*`
- Test: `tests/repositories/schema.test.ts`, `tests/lib/time.test.ts`

**Interfaces:**
- Produces: tabele `plans, days, blocks, exercises, sessions, sessionExercises, sessionSets` i tipovi `Plan, Day, Block, Exercise, Session, SessionExercise, SessionSet` (select tipovi) + `NewX` (insert tipovi); `type Db`; `createTestDb(): Db`; `newId(): string`; `nowIso(): string`; `todayIso(): string`; `formatDateSr(iso: string): string`.

- [x] **Step 1: Testovi**

`tests/lib/time.test.ts`:

```ts
import { formatDateSr } from '../../src/lib/time';

test('formatDateSr formatira ISO datum na srpski', () => {
  expect(formatDateSr('2026-08-29')).toBe('Sub, 29 Aug 2026');
  expect(formatDateSr('2026-01-01T10:00:00.000Z')).toBe('Čet, 1 Jan 2026');
});
```

`tests/repositories/schema.test.ts`:

```ts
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
```

Run: `npm test -- time schema` → FAIL (moduli ne postoje).

- [x] **Step 2: lib/ids.ts i lib/time.ts**

```ts
// src/lib/ids.ts
import * as Crypto from 'expo-crypto';
export function newId(): string {
  return Crypto.randomUUID();
}
```

```ts
// src/lib/time.ts
const DAYS = ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'];

export function nowIso(): string {
  return new Date().toISOString();
}

/** YYYY-MM-DD u lokalnoj zoni. */
export function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Prihvata 'YYYY-MM-DD' ili puni ISO; vraća npr. 'Sub, 29 Aug 2026'. */
export function formatDateSr(iso: string): string {
  const d = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
```

- [x] **Step 3: Šema**

`src/db/schema.ts`:

```ts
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
```

`src/db/types.ts`:

```ts
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type * as schema from './schema';

// 'sync' → isti repozitorijumi rade nad expo-sqlite (app) i better-sqlite3 (testovi).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = BaseSQLiteDatabase<'sync', any, typeof schema>;
```

`src/db/client.ts` (koristi samo app, ne testovi):

```ts
import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';
import type { Db } from './types';

const expoDb = openDatabaseSync('homeworkout.db');
export const db: Db = drizzle(expoDb, { schema });
```

`drizzle.config.ts`:

```ts
import type { Config } from 'drizzle-kit';

export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'expo',
} satisfies Config;
```

- [x] **Step 4: Generiši migraciju**

Run: `npm run db:generate`
Expected: `drizzle/0000_<ime>.sql` i `drizzle/migrations.js` postoje. Otvori SQL i proveri da ima 7 `CREATE TABLE`.

- [x] **Step 5: Test DB harness**

`tests/helpers/testDb.ts`:

```ts
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import * as schema from '../../src/db/schema';
import type { Db } from '../../src/db/types';

export function createTestDb(): Db {
  const sqlite = new Database(':memory:');
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: 'drizzle' });
  return db as unknown as Db;
}
```

- [x] **Step 6: Testovi prolaze**

Run: `npm test -- time schema`
Expected: PASS (2 fajla). Ako `better-sqlite3` javi grešku o ABI/Node verziji: `npm rebuild better-sqlite3`.

- [x] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: drizzle schema, migrations and test db harness

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 4: Seed plana iz reference

**Files:**
- Create: `src/db/reference-plan.ts`, `src/db/seed.ts`
- Test: `tests/repositories/seed.test.ts`

**Interfaces:**
- Produces: `REFERENCE_PLAN: ReferencePlan` (čisti podaci), `seedReferencePlan(db: Db): void` (idempotentno — ne radi ništa ako postoji bilo koji plan).

- [x] **Step 1: Test**

`tests/repositories/seed.test.ts`:

```ts
/** @jest-environment node */
import { createTestDb } from '../helpers/testDb';
import { seedReferencePlan } from '../../src/db/seed';
import { plans, days, blocks, exercises } from '../../src/db/schema';

test('seed kreira referentni plan sa 3 dana i 20 vežbi, idempotentno', () => {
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
  expect(ex).toHaveLength(20);
  const zgibovi = ex.find((e) => e.name === 'Zgibovi (nadhvat)');
  expect(zgibovi?.isWeighted).toBe(true);
  expect(zgibovi?.setCount).toBe(4);
  expect(zgibovi?.repRangeMin).toBe(6);
  expect(zgibovi?.repRangeMax).toBe(10);
  expect(zgibovi?.restSec).toBe(90);
});
```

Run: `npm test -- seed` → FAIL.

- [x] **Step 2: Referentni podaci**

`src/db/reference-plan.ts`:

```ts
export type RefExercise = {
  name: string; sets: number; repMin: number; repMax: number; rir: string | null; restSec: number; weighted?: boolean;
};
export type RefBlock = { label: string; color: string; restLabel: string; exercises: RefExercise[] };
export type RefDay = { label: string; title: string; subtitle: string; color: string; blocks: RefBlock[] };
export type ReferencePlan = { name: string; days: RefDay[] };

const LIME = '#c8ff00', ROSE = '#ff4d6d', AMBER = '#ffb700', CYAN = '#00d4ff';

export const REFERENCE_PLAN: ReferencePlan = {
  name: 'Kućna teretana',
  days: [
    {
      label: 'UTO', title: 'TRENING A', subtitle: 'SNAGA + RAMENA', color: LIME,
      blocks: [
        { label: 'A', color: LIME, restLabel: '90–120 s', exercises: [
          { name: 'Čučanj', sets: 4, repMin: 6, repMax: 8, rir: 'RIR 1–2', restSec: 120 },
          { name: 'Zgibovi (nadhvat)', sets: 4, repMin: 6, repMax: 10, rir: 'RIR 1', restSec: 90, weighted: true },
        ] },
        { label: 'B', color: AMBER, restLabel: '90 s', exercises: [
          { name: 'Bench Press', sets: 4, repMin: 6, repMax: 8, rir: 'RIR 1–2', restSec: 120 },
          { name: 'Face Pull', sets: 3, repMin: 12, repMax: 15, rir: 'RIR 1', restSec: 60 },
        ] },
        { label: 'C', color: ROSE, restLabel: '60–90 s', exercises: [
          { name: 'Military Press', sets: 3, repMin: 6, repMax: 8, rir: 'RIR 1', restSec: 90 },
          { name: 'Triceps Pushdown', sets: 3, repMin: 10, repMax: 15, rir: 'RIR 0*', restSec: 60 },
        ] },
      ],
    },
    {
      label: 'ČET', title: 'TRENING B', subtitle: 'ZADNJI LANCI + LEĐA', color: ROSE,
      blocks: [
        { label: 'A', color: LIME, restLabel: '90–120 s', exercises: [
          { name: 'Trap Bar Deadlift', sets: 4, repMin: 6, repMax: 8, rir: 'RIR 1–2', restSec: 120 },
          { name: 'Hanging Leg Raise', sets: 3, repMin: 10, repMax: 15, rir: 'RIR 0*', restSec: 60 },
        ] },
        { label: 'B', color: AMBER, restLabel: '90 s', exercises: [
          { name: 'Bulgarian Split Squat', sets: 3, repMin: 8, repMax: 10, rir: 'RIR 1', restSec: 90 },
          { name: 'Dips', sets: 3, repMin: 8, repMax: 12, rir: 'RIR 1', restSec: 90, weighted: true },
        ] },
        { label: 'C', color: ROSE, restLabel: '90 s', exercises: [
          { name: 'T-Bar Row / Veslanje', sets: 4, repMin: 8, repMax: 10, rir: 'RIR 1', restSec: 90 },
        ] },
      ],
    },
    {
      label: 'NED', title: 'TRENING C', subtitle: 'DELOAD / VOLUMEN', color: AMBER,
      blocks: [
        { label: 'A', color: LIME, restLabel: '90–120 s', exercises: [
          { name: 'Čučanj (–15%)', sets: 3, repMin: 6, repMax: 8, rir: 'RIR 2', restSec: 120 },
          { name: 'Chin-Up (podhvat)', sets: 3, repMin: 6, repMax: 10, rir: 'RIR 1', restSec: 90, weighted: true },
        ] },
        { label: 'B', color: AMBER, restLabel: '90 s', exercises: [
          { name: 'Kosi Bench Press', sets: 3, repMin: 8, repMax: 10, rir: 'RIR 1', restSec: 90 },
          { name: 'Nordic Curl (asist.)', sets: 3, repMin: 3, repMax: 5, rir: 'RIR 1', restSec: 90 },
        ] },
        { label: 'C', color: ROSE, restLabel: '60–90 s', exercises: [
          { name: 'Hip Thrust', sets: 3, repMin: 10, repMax: 12, rir: 'RIR 1', restSec: 90 },
        ] },
        { label: 'D', color: CYAN, restLabel: '60–90 s', exercises: [
          { name: 'Biceps Pregib', sets: 3, repMin: 10, repMax: 12, rir: 'RIR 0*', restSec: 60 },
          { name: 'Bočno Podizanje', sets: 3, repMin: 10, repMax: 12, rir: 'RIR 0*', restSec: 60 },
        ] },
      ],
    },
  ],
};
```

- [x] **Step 3: seed.ts**

```ts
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
```

- [x] **Step 4: Test prolazi**

Run: `npm test -- seed` → PASS.

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: seed reference plan

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 5: Repozitorijum planova

**Files:**
- Create: `src/repositories/plans.ts`
- Test: `tests/repositories/plans.test.ts`

**Interfaces:**
- Produces:
  - `getActivePlan(db): Plan | null`
  - `getDaysForPlan(db, planId): Day[]` (sortirano po `sortOrder`)
  - `getDayDetail(db, dayId): DayDetail | null` gde `type DayDetail = Day & { blocks: (Block & { exercises: Exercise[] })[] }`
  - `getPlanExerciseCounts(db, planId): { dayId: string; total: number }[]`

- [x] **Step 1: Test**

`tests/repositories/plans.test.ts`:

```ts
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
```

Run: `npm test -- plans` → FAIL.

- [x] **Step 2: Implementacija**

`src/repositories/plans.ts`:

```ts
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
```

- [x] **Step 3: Test prolazi**

Run: `npm test -- plans` → PASS.

- [x] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: plans repository

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 6: DB u aplikaciji, hooks za plan, read-only Trening ekran (Milestone 1)

**Files:**
- Create: `src/hooks/queryKeys.ts`, `src/hooks/usePlan.ts`, `src/stores/uiStore.ts`
- Create: `src/features/workout/WorkoutScreen.tsx`, `WorkoutHeader.tsx`, `DayChips.tsx`, `DayView.tsx`, `BlockHeader.tsx`, `ExerciseCard.tsx`
- Modify: `app/_layout.tsx`, `app/(tabs)/index.tsx`
- Test: `tests/components/ExerciseCard.test.tsx`

**Interfaces:**
- Consumes: `getActivePlan`, `getDaysForPlan`, `getDayDetail` (Task 5), `seedReferencePlan` (Task 4), `db` (Task 3).
- Produces:
  - `queryKeys.activePlan`, `queryKeys.day(dayId)`
  - `useActivePlan(): { plan: Plan | null; days: Day[] } | undefined` (React Query `data`)
  - `useDayDetail(dayId): DayDetail | null | undefined`
  - `useUiStore` sa `{ selectedDayId, setSelectedDayId, openCards: Record<string, boolean>, toggleCard(id), completedOverlayTitle: string | null, setCompletedOverlayTitle }`
  - `ExerciseCard` props (presentational): `{ name, setsLabel, rir: string | null, isWeighted, done, open, badge: BadgeView, onToggleOpen, children? }` gde `BadgeView = { text: string; kind: 'new' | 'prev' | 'better' | 'same' | 'worse' }`. `children` je panel setova (Task 9).

- [x] **Step 1: Test za ExerciseCard**

`tests/components/ExerciseCard.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ExerciseCard } from '../../src/features/workout/ExerciseCard';

const base = {
  name: 'Zgibovi (nadhvat)', setsLabel: '4×6–10', rir: 'RIR 1', isWeighted: true, done: false, open: false,
  badge: { text: 'Nova', kind: 'new' as const }, onToggleOpen: jest.fn(),
};

test('prikazuje ime, tagove i badge', () => {
  render(<ExerciseCard {...base} />);
  expect(screen.getByText('Zgibovi (nadhvat)')).toBeTruthy();
  expect(screen.getByText('4×6–10')).toBeTruthy();
  expect(screen.getByText('RIR 1')).toBeTruthy();
  expect(screen.getByText('+ POJAS')).toBeTruthy();
  expect(screen.getByText('Nova')).toBeTruthy();
});

test('tap na header poziva onToggleOpen; children vidljiv samo kad je open', () => {
  const onToggleOpen = jest.fn();
  const { rerender } = render(<ExerciseCard {...base} onToggleOpen={onToggleOpen}><></></ExerciseCard>);
  fireEvent.press(screen.getByTestId('ex-header'));
  expect(onToggleOpen).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId('set-panel')).toBeNull();
  rerender(<ExerciseCard {...base} open onToggleOpen={onToggleOpen}><></></ExerciseCard>);
  expect(screen.getByTestId('set-panel')).toBeTruthy();
});

test('done stanje prikazuje ✓ u krugu', () => {
  render(<ExerciseCard {...base} done />);
  expect(screen.getByTestId('ex-check').props.children).toBe('✓');
});
```

Run: `npm test -- ExerciseCard` → FAIL.

- [x] **Step 2: Query keys, uiStore, hooks**

`src/hooks/queryKeys.ts`:

```ts
export const queryKeys = {
  activePlan: ['activePlan'] as const,
  day: (dayId: string) => ['day', dayId] as const,
  session: (dayId: string) => ['session', dayId] as const,
  previousSets: (dayId: string, exerciseId: string) => ['previousSets', dayId, exerciseId] as const,
  planProgress: (planId: string) => ['planProgress', planId] as const,
};
```

`src/hooks/usePlan.ts`:

```ts
import { useQuery } from '@tanstack/react-query';
import { db } from '../db/client';
import { getActivePlan, getDaysForPlan, getDayDetail } from '../repositories/plans';
import { queryKeys } from './queryKeys';

export function useActivePlan() {
  return useQuery({
    queryKey: queryKeys.activePlan,
    queryFn: () => {
      const plan = getActivePlan(db);
      return { plan, days: plan ? getDaysForPlan(db, plan.id) : [] };
    },
  });
}

export function useDayDetail(dayId: string | null) {
  return useQuery({
    queryKey: queryKeys.day(dayId ?? ''),
    queryFn: () => getDayDetail(db, dayId!),
    enabled: !!dayId,
  });
}
```

`src/stores/uiStore.ts`:

```ts
import { create } from 'zustand';

type UiState = {
  selectedDayId: string | null;
  setSelectedDayId: (id: string) => void;
  openCards: Record<string, boolean>;
  toggleCard: (id: string) => void;
  completedOverlayTitle: string | null;
  setCompletedOverlayTitle: (t: string | null) => void;
};

export const useUiStore = create<UiState>((set) => ({
  selectedDayId: null,
  setSelectedDayId: (id) => set({ selectedDayId: id }),
  openCards: {},
  toggleCard: (id) => set((s) => ({ openCards: { ...s.openCards, [id]: !s.openCards[id] } })),
  completedOverlayTitle: null,
  setCompletedOverlayTitle: (t) => set({ completedOverlayTitle: t }),
}));
```

- [x] **Step 3: Komponente**

`src/features/workout/ExerciseCard.tsx`:

```tsx
import { Pressable, View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { Tag } from '../../components/Tag';
import { colors, space } from '../../theme';

export type BadgeView = { text: string; kind: 'new' | 'prev' | 'better' | 'same' | 'worse' };

type Props = {
  name: string; setsLabel: string; rir: string | null; isWeighted: boolean; done: boolean; open: boolean;
  badge: BadgeView; onToggleOpen: () => void; children?: React.ReactNode;
};

const badgeColor: Record<BadgeView['kind'], string> = {
  new: colors.muted, prev: colors.muted, better: colors.accent, same: colors.warn, worse: colors.accent2,
};

export function ExerciseCard({ name, setsLabel, rir, isWeighted, done, open, badge, onToggleOpen, children }: Props) {
  return (
    <View style={[styles.card, done && styles.cardDone]}>
      <Pressable testID="ex-header" onPress={onToggleOpen} style={styles.header}>
        <View style={[styles.check, done && styles.checkDone]}>
          <AppText testID="ex-check" size={11} color={colors.black}>{done ? '✓' : ''}</AppText>
        </View>
        <View style={styles.info}>
          <AppText weight="700" size={14} numberOfLines={1} color={done ? colors.muted : colors.text}
            style={done ? styles.strike : undefined}>{name}</AppText>
          <View style={styles.meta}>
            <Tag color="accent">{setsLabel}</Tag>
            {rir ? <Tag color="accent2">{rir}</Tag> : null}
            {isWeighted ? <Tag color="accent3">+ POJAS</Tag> : null}
          </View>
        </View>
        <View style={styles.right}>
          <View style={[styles.badge, { borderColor: badge.kind === 'new' || badge.kind === 'prev' ? colors.border : badgeColor[badge.kind] + '40' }]}>
            <AppText size={10} color={badgeColor[badge.kind]}>{badge.text}</AppText>
          </View>
          <AppText size={12} color={colors.muted}>{open ? '▲' : '▼'}</AppText>
        </View>
      </Pressable>
      {open && children ? <View testID="set-panel" style={styles.panel}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, overflow: 'hidden' },
  cardDone: { borderColor: colors.doneBorder },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 12, paddingHorizontal: space.lg },
  check: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.border2, alignItems: 'center', justifyContent: 'center' },
  checkDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  info: { flex: 1, minWidth: 0 },
  strike: { textDecorationLine: 'line-through' },
  meta: { flexDirection: 'row', gap: 5, marginTop: 3, flexWrap: 'wrap' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { backgroundColor: colors.surface2, borderWidth: 1, borderRadius: 3, paddingVertical: 2, paddingHorizontal: 6 },
  panel: { paddingHorizontal: space.lg, paddingBottom: space.lg },
});
```

`src/features/workout/BlockHeader.tsx`:

```tsx
import { View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';

export function BlockHeader({ label, color, restLabel }: { label: string; color: string; restLabel: string }) {
  return (
    <View style={styles.row}>
      <View style={[styles.label, { borderColor: color }]}>
        <AppText variant="display" size={13} spacing={3} color={color}>BLOK {label}</AppText>
      </View>
      <AppText size={10} spacing={1} color={colors.muted}>⏱ {restLabel}</AppText>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  label: { borderWidth: 1, borderRadius: 3, paddingVertical: 3, paddingHorizontal: 10 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
});
```

`src/features/workout/DayChips.tsx`:

```tsx
import { ScrollView, Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';
import type { Day } from '../../db/schema';

type Props = { days: Day[]; selectedId: string | null; completedIds: Set<string>; onSelect: (id: string) => void };

export function DayChips({ days, selectedId, completedIds, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {days.map((d) => {
        const active = d.id === selectedId;
        const completed = completedIds.has(d.id);
        return (
          <Pressable key={d.id} onPress={() => onSelect(d.id)}
            style={[styles.chip, active && styles.active, !active && completed && styles.completed]}>
            <AppText weight="700" size={11} spacing={1.5}
              color={active ? colors.black : completed ? colors.doneBorder : colors.muted}>{d.label}</AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 4, paddingVertical: 12, paddingHorizontal: 14 },
  chip: { paddingVertical: 7, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, borderRadius: 4 },
  active: { backgroundColor: colors.accent, borderColor: colors.accent },
  completed: { borderColor: colors.doneBorder },
});
```

`src/features/workout/WorkoutHeader.tsx`:

```tsx
import { View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';
import { formatDateSr, todayIso } from '../../lib/time';

export function WorkoutHeader({ done, total }: { done: number; total: number }) {
  return (
    <View style={styles.header}>
      <AppText variant="display" size={36} spacing={4} color={colors.accent}>
        KUĆNA<AppText variant="display" size={36} color={colors.text} style={{ opacity: 0.25 }}>.</AppText>
      </AppText>
      <View style={{ alignItems: 'flex-end' }}>
        <AppText size={11} spacing={2} color={colors.muted}>{formatDateSr(todayIso()).toUpperCase()}</AppText>
        <AppText variant="display" size={22} spacing={2} color={colors.accent}>{done} / {total}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 24, paddingBottom: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
});
```

`src/features/workout/DayView.tsx` (read-only verzija; Task 9 zamenjuje `ExerciseCard` sa `ExerciseCardContainer`):

```tsx
import { View, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { ProgressBar } from '../../components/ProgressBar';
import { BlockHeader } from './BlockHeader';
import { ExerciseCard } from './ExerciseCard';
import { colors } from '../../theme';
import { useDayDetail } from '../../hooks/usePlan';
import { useUiStore } from '../../stores/uiStore';

export function DayView({ dayId }: { dayId: string }) {
  const { data: day } = useDayDetail(dayId);
  const openCards = useUiStore((s) => s.openCards);
  const toggleCard = useUiStore((s) => s.toggleCard);
  if (!day) return null;
  const total = day.blocks.reduce((n, b) => n + b.exercises.length, 0);
  return (
    <View style={styles.wrap}>
      <View style={styles.dayHeader}>
        <View>
          <AppText variant="display" size={28} spacing={3} color={day.color}>{day.title}</AppText>
          <AppText size={10} spacing={3} color={colors.muted}>{day.subtitle}</AppText>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <ProgressBar ratio={0} color={day.color} />
          <AppText size={10} spacing={1} color={colors.muted}>0 / {total}</AppText>
        </View>
      </View>
      {day.blocks.map((b) => (
        <View key={b.id} style={styles.block}>
          <BlockHeader label={b.label} color={b.color} restLabel={b.restLabel} />
          <View style={{ gap: 7 }}>
            {b.exercises.map((e) => (
              <ExerciseCard key={e.id} name={e.name} setsLabel={`${e.setCount}×${e.repRangeMin}–${e.repRangeMax}`} rir={e.rir}
                isWeighted={e.isWeighted} done={false} open={!!openCards[e.id]} badge={{ text: 'Nova', kind: 'new' }}
                onToggleOpen={() => toggleCard(e.id)} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 14, paddingBottom: 100 },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  block: { marginBottom: 16 },
});
```

`src/features/workout/WorkoutScreen.tsx`:

```tsx
import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme';
import { useActivePlan } from '../../hooks/usePlan';
import { useUiStore } from '../../stores/uiStore';
import { WorkoutHeader } from './WorkoutHeader';
import { DayChips } from './DayChips';
import { DayView } from './DayView';
import { AppText } from '../../components/AppText';

export function WorkoutScreen() {
  const { data } = useActivePlan();
  const selectedDayId = useUiStore((s) => s.selectedDayId);
  const setSelectedDayId = useUiStore((s) => s.setSelectedDayId);

  useEffect(() => {
    if (data?.days.length && (!selectedDayId || !data.days.some((d) => d.id === selectedDayId))) {
      setSelectedDayId(data.days[0].id);
    }
  }, [data, selectedDayId, setSelectedDayId]);

  if (!data) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.plan) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <AppText color={colors.muted}>Nema aktivnog plana.</AppText>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <WorkoutHeader done={0} total={0} />
      <DayChips days={data.days} selectedId={selectedDayId} completedIds={new Set()} onSelect={setSelectedDayId} />
      <ScrollView keyboardShouldPersistTaps="handled">
        {selectedDayId ? <DayView dayId={selectedDayId} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}
```

`app/(tabs)/index.tsx`:

```tsx
import { WorkoutScreen } from '../../src/features/workout/WorkoutScreen';
export default WorkoutScreen;
```

- [x] **Step 4: Root layout: migracije, seed, QueryClient**

`app/_layout.tsx` — zameni ceo fajl:

```tsx
import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../drizzle/migrations';
import { db } from '../src/db/client';
import { seedReferencePlan } from '../src/db/seed';
import { colors } from '../src/theme';
import { AppText } from '../src/components/AppText';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, gcTime: Infinity } } });

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ BebasNeue_400Regular, DMSans_400Regular, DMSans_500Medium, DMSans_700Bold });
  const { success, error } = useMigrations(db, migrations);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (success && !seeded) {
      seedReferencePlan(db);
      setSeeded(true);
    }
  }, [success, seeded]);

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <AppText color={colors.accent2}>Greška baze: {error.message}</AppText>
      </View>
    );
  }
  if (!fontsLoaded || !seeded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </QueryClientProvider>
  );
}
```

Ako TypeScript prijavi grešku za `import migrations from '../drizzle/migrations'`, dodaj `drizzle/migrations.d.ts`:

```ts
declare const migrations: { journal: unknown; migrations: Record<string, string> };
export default migrations;
```

- [x] **Step 5: Testovi + ručna provera**

Run: `npm test` → svi PASS (uključujući ExerciseCard).
Run: `npx expo start --android`. Očekivano: header „KUĆNA." + datum + `0 / 0`, čipovi UTO/ČET/NED, klik menja dan, blokovi A–D sa karticama, tap na karticu okreće strelicu (panel prazan). Ako se app ruši na `openDatabaseSync`: u Expo Go je expo-sqlite podržan; ako ne, `npx expo run:android`.

- [x] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: read-only workout screen with db, migrations and seed (milestone 1)

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 7: Čista logika — compareSets, exerciseBadge, progress

**Files:**
- Create: `src/lib/compare.ts`, `src/lib/progress.ts`
- Test: `tests/lib/compare.test.ts`, `tests/lib/progress.test.ts`

**Interfaces:**
- Produces:
  - `type SetLike = { weight: number | null; reps: number | null; done: boolean }`
  - `compareSets(prevWeight: number | null, currWeight: number | null): { text: string; kind: 'up' | 'down' | 'eq' | 'none' }`
  - `exerciseBadge(prev: SetLike[] | null, curr: SetLike[]): BadgeView` (isti `BadgeView` kao u Task 6 — premesti tip u `compare.ts` i importuj ga u `ExerciseCard.tsx`)
  - `formatPrevSet(prev: SetLike | null, isWeighted: boolean): string` → `'+10kg×8'` / `'60kg×8'` / `'—'`
  - `dayProgress(doneFlags: boolean[]): { done: number; total: number; ratio: number; complete: boolean }`

- [x] **Step 1: Testovi**

`tests/lib/compare.test.ts`:

```ts
import { compareSets, exerciseBadge, formatPrevSet } from '../../src/lib/compare';

describe('compareSets', () => {
  test('bez prethodnog ili trenutnog → none', () => {
    expect(compareSets(null, 60)).toEqual({ text: '', kind: 'none' });
    expect(compareSets(60, null)).toEqual({ text: '', kind: 'none' });
  });
  test('veće → up sa +delta na 1 decimalu', () => {
    expect(compareSets(60, 62.5)).toEqual({ text: '+2.5', kind: 'up' });
  });
  test('manje → down', () => {
    expect(compareSets(60, 57.5)).toEqual({ text: '-2.5', kind: 'down' });
  });
  test('isto → eq', () => {
    expect(compareSets(60, 60)).toEqual({ text: '=', kind: 'eq' });
  });
});

const s = (weight: number | null, reps: number | null = null, done = false) => ({ weight, reps, done });

describe('exerciseBadge', () => {
  test('nema prethodnog → Nova', () => {
    expect(exerciseBadge(null, [s(null)])).toEqual({ text: 'Nova', kind: 'new' });
    expect(exerciseBadge([s(null), s(null)], [s(null)])).toEqual({ text: 'Nova', kind: 'new' });
  });
  test('ima prethodni, nema unosa → Preth: max', () => {
    expect(exerciseBadge([s(60), s(62.5)], [s(null)])).toEqual({ text: 'Preth: 62.5kg', kind: 'prev' });
  });
  test('poređenje maksimuma', () => {
    expect(exerciseBadge([s(60)], [s(65)])).toEqual({ text: '↑ 65kg', kind: 'better' });
    expect(exerciseBadge([s(60)], [s(60)])).toEqual({ text: '= 60kg', kind: 'same' });
    expect(exerciseBadge([s(60)], [s(55), s(50)])).toEqual({ text: '↓ 55kg', kind: 'worse' });
  });
});

describe('formatPrevSet', () => {
  test('bez prethodnog → —', () => expect(formatPrevSet(null, false)).toBe('—'));
  test('sa težinom', () => expect(formatPrevSet(s(60, 8), false)).toBe('60kg×8'));
  test('pojas', () => expect(formatPrevSet(s(10, 8), true)).toBe('+10kg×8'));
  test('pojas bez težine', () => expect(formatPrevSet(s(null, 8), true)).toBe('+0kg×8'));
  test('nepoznato', () => expect(formatPrevSet(s(null, null), false)).toBe('?kg×?'));
});
```

`tests/lib/progress.test.ts`:

```ts
import { dayProgress } from '../../src/lib/progress';

test('dayProgress', () => {
  expect(dayProgress([])).toEqual({ done: 0, total: 0, ratio: 0, complete: false });
  expect(dayProgress([true, false, false, true])).toEqual({ done: 2, total: 4, ratio: 0.5, complete: false });
  expect(dayProgress([true, true])).toEqual({ done: 2, total: 2, ratio: 1, complete: true });
});
```

Run: `npm test -- lib` → FAIL.

- [x] **Step 2: Implementacija**

`src/lib/compare.ts`:

```ts
export type SetLike = { weight: number | null; reps: number | null; done: boolean };
export type BadgeView = { text: string; kind: 'new' | 'prev' | 'better' | 'same' | 'worse' };
export type Delta = { text: string; kind: 'up' | 'down' | 'eq' | 'none' };

export function compareSets(prevWeight: number | null, currWeight: number | null): Delta {
  if (prevWeight == null || currWeight == null) return { text: '', kind: 'none' };
  const d = currWeight - prevWeight;
  if (d > 0) return { text: `+${d.toFixed(1)}`, kind: 'up' };
  if (d < 0) return { text: d.toFixed(1), kind: 'down' };
  return { text: '=', kind: 'eq' };
}

function maxWeight(sets: SetLike[]): number | null {
  const ws = sets.map((s) => s.weight).filter((w): w is number => w != null);
  return ws.length ? Math.max(...ws) : null;
}

export function exerciseBadge(prev: SetLike[] | null, curr: SetLike[]): BadgeView {
  const pm = prev ? maxWeight(prev) : null;
  if (pm == null) return { text: 'Nova', kind: 'new' };
  const cm = maxWeight(curr);
  if (cm == null) return { text: `Preth: ${pm}kg`, kind: 'prev' };
  if (cm > pm) return { text: `↑ ${cm}kg`, kind: 'better' };
  if (cm < pm) return { text: `↓ ${cm}kg`, kind: 'worse' };
  return { text: `= ${cm}kg`, kind: 'same' };
}

export function formatPrevSet(prev: SetLike | null, isWeighted: boolean): string {
  if (!prev) return '—';
  const reps = prev.reps ?? '?';
  if (isWeighted) return `+${prev.weight ?? 0}kg×${reps}`;
  return `${prev.weight ?? '?'}kg×${reps}`;
}
```

`src/lib/progress.ts`:

```ts
export function dayProgress(doneFlags: boolean[]) {
  const total = doneFlags.length;
  const done = doneFlags.filter(Boolean).length;
  return { done, total, ratio: total ? done / total : 0, complete: total > 0 && done === total };
}
```

U `src/features/workout/ExerciseCard.tsx` zameni lokalnu definiciju `BadgeView` sa `import type { BadgeView } from '../../lib/compare';` i re-exportuj: `export type { BadgeView };`.

- [x] **Step 3: Testovi prolaze**

Run: `npm test` → PASS.

- [x] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: set comparison, badge and progress logic

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 8: Repozitorijum sesija

**Files:**
- Create: `src/repositories/sessions.ts`
- Test: `tests/repositories/sessions.test.ts`

**Interfaces:**
- Consumes: `getDayDetail`, `getDaysForPlan`, `getPlanExerciseCounts` (Task 5).
- Produces:
  - `type SessionDetail = Session & { exercises: (SessionExercise & { sets: SessionSet[] })[] }`
  - `getOpenSession(db, dayId): SessionDetail | null`
  - `getOrCreateOpenSession(db, dayId): SessionDetail` (baca ako dan ne postoji)
  - `updateSet(db, setId, patch: { weight?: number | null; reps?: number | null; done?: boolean }): void`
  - `setExerciseDone(db, sessionExerciseId, done: boolean): void`
  - `setAllSetsDone(db, sessionExerciseId): void` (svi setovi done + vežba done)
  - `updateExerciseNote(db, sessionExerciseId, note: string): void`
  - `completeSession(db, sessionId): void`
  - `discardOpenSession(db, dayId): void` (hard delete otvorene sesije sa vežbama i setovima)
  - `getPreviousSets(db, dayId, exerciseId, nameFallback: string): SessionSet[] | null`
  - `getPlanProgress(db, planId): { dayId: string; done: number; total: number }[]`

- [x] **Step 1: Test**

`tests/repositories/sessions.test.ts`:

```ts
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
```

Run: `npm test -- sessions` → FAIL.

- [x] **Step 2: Implementacija**

`src/repositories/sessions.ts`:

```ts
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
```

- [x] **Step 3: Testovi prolaze**

Run: `npm test -- sessions` → PASS.

- [x] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: sessions repository

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 9: Session hooks, NumberField, SetRow, panel setova u kartici

**Files:**
- Create: `src/hooks/useSession.ts`, `src/components/NumberField.tsx`, `src/features/workout/SetRow.tsx`, `src/features/workout/ExerciseCardContainer.tsx`
- Modify: `src/features/workout/DayView.tsx`
- Test: `tests/components/NumberField.test.tsx`, `tests/components/SetRow.test.tsx`

**Interfaces:**
- Consumes: sve iz Task 8; `compareSets`, `exerciseBadge`, `formatPrevSet` (Task 7); `queryKeys` (Task 6).
- Produces:
  - `useOpenSession(dayId): UseQueryResult<SessionDetail>` — queryFn poziva `getOrCreateOpenSession`
  - `usePreviousSets(dayId, exerciseId, name): UseQueryResult<SessionSet[] | null>`
  - `usePlanProgress(planId): UseQueryResult<{dayId, done, total}[]>`
  - `useSessionMutations(dayId, planId)` → `{ updateSet(setId, patch), toggleSet(sessionExerciseId, setId, currentlyDone, allOtherDone), markAll(sessionExerciseId), setNote(sessionExerciseId, note), completeSession(sessionId), discard() }`. Svaka mutacija invalidira `queryKeys.session(dayId)` i `queryKeys.planProgress(planId)`; greška → `console.error` + `Alert.alert('Nije sačuvano', 'Probaj ponovo.')`.
  - `<NumberField value={number|null} onCommit={(v: number|null)=>void} placeholder step={0.5|1} testID />` — commit posle 300 ms pauze u kucanju ili na blur.
  - `<SetRow index prevLabel delta={Delta} weight reps done isWeighted onWeight onReps onToggleDone />`
  - `ExerciseCardContainer` props: `{ sessionExercise: SessionExercise & { sets: SessionSet[] }; dayId; planId; sessionId; setsLabel; rir; onExerciseCompleted(sessionExercise) }` — poziva `onExerciseCompleted` kad poslednji set postane done (mesto gde Plan 2 kači timer).

- [x] **Step 1: Testovi**

`tests/components/NumberField.test.tsx`:

```tsx
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import { NumberField } from '../../src/components/NumberField';

jest.useFakeTimers();

test('commit posle debounce-a kao broj; prazno → null', () => {
  const onCommit = jest.fn();
  render(<NumberField value={null} onCommit={onCommit} placeholder="kg" step={0.5} testID="w" />);
  fireEvent.changeText(screen.getByTestId('w'), '62,5');
  act(() => { jest.advanceTimersByTime(300); });
  expect(onCommit).toHaveBeenLastCalledWith(62.5);
  fireEvent.changeText(screen.getByTestId('w'), '');
  act(() => { jest.advanceTimersByTime(300); });
  expect(onCommit).toHaveBeenLastCalledWith(null);
});

test('prikazuje početnu vrednost', () => {
  render(<NumberField value={60} onCommit={jest.fn()} placeholder="kg" step={0.5} testID="w" />);
  expect(screen.getByTestId('w').props.value).toBe('60');
});
```

`tests/components/SetRow.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react-native';
import { SetRow } from '../../src/features/workout/SetRow';

test('SetRow prikazuje prethodni, deltu i toggle', () => {
  const onToggleDone = jest.fn();
  render(
    <SetRow index={0} prevLabel="60kg×8" delta={{ text: '+2.5', kind: 'up' }} weight={62.5} reps={8} done={false}
      isWeighted={false} onWeight={jest.fn()} onReps={jest.fn()} onToggleDone={onToggleDone} />
  );
  expect(screen.getByText('1')).toBeTruthy();
  expect(screen.getByText('60kg×8')).toBeTruthy();
  expect(screen.getByText('+2.5')).toBeTruthy();
  fireEvent.press(screen.getByTestId('set-done-0'));
  expect(onToggleDone).toHaveBeenCalled();
});
```

Run: `npm test -- NumberField SetRow` → FAIL.

- [x] **Step 2: NumberField**

`src/components/NumberField.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

type Props = { value: number | null; onCommit: (v: number | null) => void; placeholder: string; step: 0.5 | 1; testID?: string; width?: number };

export function parseNumber(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function NumberField({ value, onCommit, placeholder, step, testID, width = 64 }: Props) {
  const [text, setText] = useState(value == null ? '' : String(value));
  const [focused, setFocused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!focused) setText(value == null ? '' : String(value));
  }, [value, focused]);

  const schedule = (t: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onCommit(parseNumber(t)), 300);
  };

  return (
    <TextInput
      testID={testID}
      value={text}
      onChangeText={(t) => { setText(t); schedule(t); }}
      onFocus={() => setFocused(true)}
      onBlur={() => { setFocused(false); if (timer.current) clearTimeout(timer.current); onCommit(parseNumber(text)); }}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      keyboardType={step === 1 ? 'number-pad' : 'decimal-pad'}
      selectTextOnFocus
      style={[styles.input, { width }, focused && styles.focused]}
    />
  );
}

const styles = StyleSheet.create({
  input: { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, color: colors.text, fontFamily: fonts.body700, fontSize: 15, textAlign: 'center', paddingVertical: 7, paddingHorizontal: 4, borderRadius: 6 },
  focused: { borderColor: colors.accent, backgroundColor: colors.surface3 },
});
```

- [x] **Step 3: SetRow**

`src/features/workout/SetRow.tsx`:

```tsx
import { View, Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { NumberField } from '../../components/NumberField';
import { colors } from '../../theme';
import type { Delta } from '../../lib/compare';

type Props = {
  index: number; prevLabel: string; delta: Delta; weight: number | null; reps: number | null; done: boolean; isWeighted: boolean;
  onWeight: (v: number | null) => void; onReps: (v: number | null) => void; onToggleDone: () => void;
};

const deltaColor: Record<Delta['kind'], string> = { up: colors.accent, down: colors.accent2, eq: colors.warn, none: 'transparent' };

export function SetRow({ index, prevLabel, delta, weight, reps, done, isWeighted, onWeight, onReps, onToggleDone }: Props) {
  return (
    <View style={styles.row}>
      <AppText variant="display" size={18} color={colors.muted} style={styles.num}>{String(index + 1)}</AppText>
      <AppText size={10} color={colors.muted} style={styles.prev}>{prevLabel}</AppText>
      <View style={styles.cell}>
        <NumberField value={weight} onCommit={onWeight} placeholder={isWeighted ? '0' : 'kg'} step={0.5} testID={`w-${index}`} />
        <AppText weight="700" size={10} color={deltaColor[delta.kind]} style={styles.delta}>{delta.text || ' '}</AppText>
      </View>
      <View style={styles.cell}>
        <NumberField value={reps} onCommit={onReps} placeholder="rep" step={1} testID={`r-${index}`} />
        <AppText size={10} style={styles.delta}>{' '}</AppText>
      </View>
      <Pressable testID={`set-done-${index}`} onPress={onToggleDone} style={[styles.doneBtn, done && styles.doneBtnChecked]}>
        <AppText size={13} color={colors.black}>{done ? '✓' : ''}</AppText>
      </Pressable>
    </View>
  );
}

export function SetTableHeader({ isWeighted }: { isWeighted: boolean }) {
  const h = (t: string, flex?: number, w?: number) => (
    <AppText key={t} weight="700" size={10} spacing={1.5} color={colors.muted} style={[styles.th, flex ? { flex } : null, w ? { width: w } : null]}>{t}</AppText>
  );
  return (
    <View style={[styles.row, styles.thead]}>
      {h('#', undefined, 34)}{h('PRETH.', 1)}{h(isWeighted ? 'POJAS (kg)' : 'TEŽINA (kg)', undefined, 72)}{h('PONAV.', undefined, 72)}{h('✓', undefined, 34)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5, gap: 4 },
  thead: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 8 },
  th: { textAlign: 'center' },
  num: { width: 34 },
  prev: { flex: 1, textAlign: 'center' },
  cell: { width: 72, alignItems: 'center' },
  delta: { marginTop: 2, minHeight: 14, textAlign: 'center' },
  doneBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: colors.border2, alignItems: 'center', justifyContent: 'center', marginLeft: 2 },
  doneBtnChecked: { backgroundColor: colors.accent, borderColor: colors.accent },
});
```

- [x] **Step 4: Hooks**

`src/hooks/useSession.ts`:

```ts
import { Alert } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { db } from '../db/client';
import {
  getOrCreateOpenSession, getPreviousSets, getPlanProgress, updateSet, setExerciseDone, setAllSetsDone,
  updateExerciseNote, completeSession, discardOpenSession,
} from '../repositories/sessions';
import { queryKeys } from './queryKeys';

export function useOpenSession(dayId: string) {
  return useQuery({ queryKey: queryKeys.session(dayId), queryFn: () => getOrCreateOpenSession(db, dayId) });
}

export function usePreviousSets(dayId: string, exerciseId: string, name: string) {
  return useQuery({ queryKey: queryKeys.previousSets(dayId, exerciseId), queryFn: () => getPreviousSets(db, dayId, exerciseId, name) });
}

export function usePlanProgress(planId: string | undefined) {
  return useQuery({ queryKey: queryKeys.planProgress(planId ?? ''), queryFn: () => getPlanProgress(db, planId!), enabled: !!planId });
}

function reportError(e: unknown) {
  console.error(e);
  Alert.alert('Nije sačuvano', 'Probaj ponovo.');
}

export function useSessionMutations(dayId: string, planId: string) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.session(dayId) });
    qc.invalidateQueries({ queryKey: queryKeys.planProgress(planId) });
  };
  const opts = { onSuccess: invalidate, onError: reportError };

  const updateSetM = useMutation({ mutationFn: (a: { setId: string; patch: { weight?: number | null; reps?: number | null; done?: boolean } }) => updateSet(db, a.setId, a.patch), ...opts });
  const toggleSetM = useMutation({
    mutationFn: (a: { sessionExerciseId: string; setId: string; currentlyDone: boolean; allOtherDone: boolean }) => {
      const nextDone = !a.currentlyDone;
      updateSet(db, a.setId, { done: nextDone });
      setExerciseDone(db, a.sessionExerciseId, nextDone && a.allOtherDone);
      return nextDone && a.allOtherDone;
    }, ...opts,
  });
  const markAllM = useMutation({ mutationFn: (sessionExerciseId: string) => setAllSetsDone(db, sessionExerciseId), ...opts });
  const noteM = useMutation({ mutationFn: (a: { sessionExerciseId: string; note: string }) => updateExerciseNote(db, a.sessionExerciseId, a.note), ...opts });
  const completeM = useMutation({
    mutationFn: (sessionId: string) => completeSession(db, sessionId),
    onSuccess: () => { invalidate(); qc.invalidateQueries({ queryKey: ['previousSets'] }); },
    onError: reportError,
  });
  const discardM = useMutation({ mutationFn: () => discardOpenSession(db, dayId), ...opts });

  return {
    updateSet: (setId: string, patch: { weight?: number | null; reps?: number | null; done?: boolean }) => updateSetM.mutate({ setId, patch }),
    toggleSet: (sessionExerciseId: string, setId: string, currentlyDone: boolean, allOtherDone: boolean) =>
      toggleSetM.mutateAsync({ sessionExerciseId, setId, currentlyDone, allOtherDone }),
    markAll: (sessionExerciseId: string) => markAllM.mutateAsync(sessionExerciseId),
    setNote: (sessionExerciseId: string, note: string) => noteM.mutate({ sessionExerciseId, note }),
    completeSession: (sessionId: string) => completeM.mutate(sessionId),
    discard: () => discardM.mutate(),
  };
}
```

- [x] **Step 5: ExerciseCardContainer**

`src/features/workout/ExerciseCardContainer.tsx`:

```tsx
import { View, TextInput, Pressable, StyleSheet } from 'react-native';
import { ExerciseCard } from './ExerciseCard';
import { SetRow, SetTableHeader } from './SetRow';
import { AppText } from '../../components/AppText';
import { colors, fonts } from '../../theme';
import { compareSets, exerciseBadge, formatPrevSet } from '../../lib/compare';
import { usePreviousSets, useSessionMutations } from '../../hooks/useSession';
import { useUiStore } from '../../stores/uiStore';
import type { SessionExercise, SessionSet } from '../../db/schema';

type Props = {
  sessionExercise: SessionExercise & { sets: SessionSet[] };
  dayId: string; planId: string; setsLabel: string; rir: string | null;
  onExerciseCompleted: (se: SessionExercise & { sets: SessionSet[] }) => void;
};

export function ExerciseCardContainer({ sessionExercise: se, dayId, planId, setsLabel, rir, onExerciseCompleted }: Props) {
  const { data: prev } = usePreviousSets(dayId, se.exerciseId, se.nameSnapshot);
  const m = useSessionMutations(dayId, planId);
  const open = useUiStore((s) => !!s.openCards[se.id]);
  const toggleCard = useUiStore((s) => s.toggleCard);
  const badge = exerciseBadge(prev ?? null, se.sets);

  const onToggleSet = async (set: SessionSet) => {
    const allOtherDone = se.sets.filter((s) => s.id !== set.id).every((s) => s.done);
    const completed = await m.toggleSet(se.id, set.id, set.done, allOtherDone);
    if (completed) onExerciseCompleted(se);
  };
  const onMarkAll = async () => {
    await m.markAll(se.id);
    onExerciseCompleted(se);
  };

  return (
    <ExerciseCard name={se.nameSnapshot} setsLabel={setsLabel} rir={rir} isWeighted={se.isWeightedSnapshot} done={se.done}
      open={open} badge={badge} onToggleOpen={() => toggleCard(se.id)}>
      <SetTableHeader isWeighted={se.isWeightedSnapshot} />
      {se.sets.map((set, i) => {
        const p = prev?.[i] ?? null;
        return (
          <SetRow key={set.id} index={i} prevLabel={formatPrevSet(p, se.isWeightedSnapshot)} delta={compareSets(p?.weight ?? null, set.weight)}
            weight={set.weight} reps={set.reps} done={set.done} isWeighted={se.isWeightedSnapshot}
            onWeight={(v) => m.updateSet(set.id, { weight: v })} onReps={(v) => m.updateSet(set.id, { reps: v })}
            onToggleDone={() => onToggleSet(set)} />
        );
      })}
      <View style={styles.footer}>
        <TextInput defaultValue={se.note} onEndEditing={(e) => m.setNote(se.id, e.nativeEvent.text)} placeholder="Beleška..."
          placeholderTextColor={colors.muted} style={styles.note} />
        <Pressable onPress={onMarkAll} style={styles.markAll}>
          <AppText weight="700" size={11} spacing={1} color={colors.black}>ZAVRŠI SVE ✓</AppText>
        </Pressable>
      </View>
    </ExerciseCard>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  note: { flex: 1, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, color: colors.text, fontFamily: fonts.body400, fontSize: 12, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 5, height: 34 },
  markAll: { backgroundColor: colors.accent, paddingVertical: 8, paddingHorizontal: 13, borderRadius: 5 },
});
```

- [x] **Step 6: DayView koristi sesiju**

Zameni `src/features/workout/DayView.tsx`:

```tsx
import { View, Pressable, Alert, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { ProgressBar } from '../../components/ProgressBar';
import { BlockHeader } from './BlockHeader';
import { ExerciseCardContainer } from './ExerciseCardContainer';
import { colors } from '../../theme';
import { useDayDetail } from '../../hooks/usePlan';
import { useOpenSession, useSessionMutations } from '../../hooks/useSession';
import { dayProgress } from '../../lib/progress';
import { useUiStore } from '../../stores/uiStore';
import type { SessionExercise, SessionSet } from '../../db/schema';

export function DayView({ dayId, planId }: { dayId: string; planId: string }) {
  const { data: day } = useDayDetail(dayId);
  const { data: session } = useOpenSession(dayId);
  const m = useSessionMutations(dayId, planId);
  const setCompletedOverlayTitle = useUiStore((s) => s.setCompletedOverlayTitle);
  if (!day || !session) return null;

  const progress = dayProgress(session.exercises.map((e) => e.done));
  const bySessionEx = new Map(session.exercises.map((e) => [e.exerciseId, e]));

  const onExerciseCompleted = (se: SessionExercise & { sets: SessionSet[] }) => {
    const allDone = session.exercises.every((e) => e.id === se.id || e.done);
    if (allDone) {
      m.completeSession(session.id);
      setTimeout(() => setCompletedOverlayTitle(session.dayTitleSnapshot), 500);
    }
  };

  const onReset = () =>
    Alert.alert('Resetuj dan?', 'Briše sve unose za ovaj trening.', [
      { text: 'Otkaži', style: 'cancel' },
      { text: 'Resetuj', style: 'destructive', onPress: () => m.discard() },
    ]);

  return (
    <View style={styles.wrap}>
      <View style={styles.dayHeader}>
        <View>
          <AppText variant="display" size={28} spacing={3} color={day.color}>{day.title}</AppText>
          <AppText size={10} spacing={3} color={colors.muted}>{day.subtitle}</AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <ProgressBar ratio={progress.ratio} color={day.color} />
            <AppText size={10} spacing={1} color={colors.muted}>{progress.done} / {progress.total}</AppText>
          </View>
          <Pressable onPress={onReset} style={styles.resetBtn}><AppText size={11} color={colors.muted}>↺</AppText></Pressable>
        </View>
      </View>
      {day.blocks.map((b) => (
        <View key={b.id} style={styles.block}>
          <BlockHeader label={b.label} color={b.color} restLabel={b.restLabel} />
          <View style={{ gap: 7 }}>
            {b.exercises.map((e) => {
              const se = bySessionEx.get(e.id);
              if (!se) return null; // vežba dodata u plan posle početka sesije — vidi se u sledećoj sesiji
              return (
                <ExerciseCardContainer key={se.id} sessionExercise={se} dayId={dayId} planId={planId}
                  setsLabel={`${e.setCount}×${e.repRangeMin}–${e.repRangeMax}`} rir={e.rir} onExerciseCompleted={onExerciseCompleted} />
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 14, paddingBottom: 100 },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  block: { marginBottom: 16 },
  resetBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 3, paddingVertical: 5, paddingHorizontal: 9 },
});
```

U `WorkoutScreen.tsx` promeni poziv na `<DayView dayId={selectedDayId} planId={data.plan.id} />`.

- [x] **Step 7: Testovi + ručna provera**

Run: `npm test` → PASS.
Run: `npx expo start --android`. Proveri: otvaranje kartice → tabela setova; unos težine se pamti posle restarta appa; čekiranje svih setova → kartica dobija zelenu ivicu i precrtano ime; „ZAVRŠI SVE" isto; ↺ → dijalog → brisanje unosa.

- [x] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: session-backed exercise cards with set entry, notes and mark-all

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 10: Globalni progress, completed čipovi, overlay „ZAVRŠENO!" (Milestone 2)

**Files:**
- Create: `src/features/workout/CompleteOverlay.tsx`
- Modify: `src/features/workout/WorkoutScreen.tsx`
- Test: `tests/components/CompleteOverlay.test.tsx`, `tests/repositories/sessions.test.ts` (dodatak: poređenje posle završetka)

**Interfaces:**
- Consumes: `usePlanProgress` (Task 9), `dayProgress` (Task 7), `useUiStore.completedOverlayTitle`.
- Produces: `<CompleteOverlay title={string|null} onClose />`.

- [x] **Step 1: Test**

`tests/components/CompleteOverlay.test.tsx`:

```tsx
import { render, screen, fireEvent } from '@testing-library/react-native';
import { CompleteOverlay } from '../../src/features/workout/CompleteOverlay';

test('skriven kad je title null', () => {
  render(<CompleteOverlay title={null} onClose={jest.fn()} />);
  expect(screen.queryByText('ZAVRŠENO!')).toBeNull();
});

test('prikazuje naslov i zatvara se', () => {
  const onClose = jest.fn();
  render(<CompleteOverlay title="TRENING A" onClose={onClose} />);
  expect(screen.getByText('ZAVRŠENO!')).toBeTruthy();
  expect(screen.getByText('TRENING A — sve vežbe završene! 💪')).toBeTruthy();
  fireEvent.press(screen.getByText('NAZAD NA PLAN'));
  expect(onClose).toHaveBeenCalled();
});
```

Run: `npm test -- CompleteOverlay` → FAIL.

- [x] **Step 2: CompleteOverlay**

`src/features/workout/CompleteOverlay.tsx`:

```tsx
import { Modal, View, Pressable, StyleSheet } from 'react-native';
import { AppText } from '../../components/AppText';
import { colors } from '../../theme';

export function CompleteOverlay({ title, onClose }: { title: string | null; onClose: () => void }) {
  return (
    <Modal visible={title != null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <AppText size={60}>🏆</AppText>
        <AppText variant="display" size={48} spacing={6} color={colors.accent}>ZAVRŠENO!</AppText>
        <AppText size={13} spacing={2} color={colors.muted}>{title} — sve vežbe završene! 💪</AppText>
        <Pressable onPress={onClose} style={styles.btn}>
          <AppText variant="display" size={17} spacing={3} color={colors.black}>NAZAD NA PLAN</AppText>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10,10,15,0.95)', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  btn: { marginTop: 6, backgroundColor: colors.accent, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 4 },
});
```

- [x] **Step 3: WorkoutScreen — progress i overlay**

Zameni `src/features/workout/WorkoutScreen.tsx`:

```tsx
import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme';
import { useActivePlan } from '../../hooks/usePlan';
import { usePlanProgress } from '../../hooks/useSession';
import { useUiStore } from '../../stores/uiStore';
import { WorkoutHeader } from './WorkoutHeader';
import { DayChips } from './DayChips';
import { DayView } from './DayView';
import { CompleteOverlay } from './CompleteOverlay';
import { AppText } from '../../components/AppText';

export function WorkoutScreen() {
  const { data } = useActivePlan();
  const { data: progress } = usePlanProgress(data?.plan?.id);
  const selectedDayId = useUiStore((s) => s.selectedDayId);
  const setSelectedDayId = useUiStore((s) => s.setSelectedDayId);
  const overlayTitle = useUiStore((s) => s.completedOverlayTitle);
  const setOverlayTitle = useUiStore((s) => s.setCompletedOverlayTitle);

  useEffect(() => {
    if (data?.days.length && (!selectedDayId || !data.days.some((d) => d.id === selectedDayId))) {
      setSelectedDayId(data.days[0].id);
    }
  }, [data, selectedDayId, setSelectedDayId]);

  if (!data) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!data.plan) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <AppText color={colors.muted}>Nema aktivnog plana.</AppText>
      </SafeAreaView>
    );
  }

  const totals = (progress ?? []).reduce((a, p) => ({ done: a.done + p.done, total: a.total + p.total }), { done: 0, total: 0 });
  const completedIds = new Set((progress ?? []).filter((p) => p.total > 0 && p.done === p.total).map((p) => p.dayId));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <WorkoutHeader done={totals.done} total={totals.total} />
      <DayChips days={data.days} selectedId={selectedDayId} completedIds={completedIds} onSelect={setSelectedDayId} />
      <ScrollView keyboardShouldPersistTaps="handled">
        {selectedDayId ? <DayView dayId={selectedDayId} planId={data.plan.id} /> : null}
      </ScrollView>
      <CompleteOverlay title={overlayTitle} onClose={() => setOverlayTitle(null)} />
    </SafeAreaView>
  );
}
```

- [x] **Step 4: Testovi + ručna provera celog toka**

Run: `npm test` → PASS.
Run: `npx expo start --android`. Tok: unesi težine, čekiraj sve setove svih vežbi jednog dana → header progress raste (`N / 18`), čip dana dobija tamnozelenu ivicu kad je ceo dan gotov, posle poslednje vežbe overlay „ZAVRŠENO!" → „NAZAD NA PLAN" → dan je prazan (nova sesija), a na karticama badge „Preth: Xkg", u redovima „60kg×8" prethodne vrednosti i delta pri unosu. Restart appa čuva sve.

- [x] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: plan progress, completed day chips and completion overlay (milestone 2)

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

## Šta ovaj plan namerno ne pokriva (sledeći planovi)

- **Plan 2 — Timer:** `timerStore`, `services/restTimer.ts`, `TimerBar`, expo-notifications, beep; kači se na `onExerciseCompleted` u `DayView` (koristi `se.restSecSnapshot`, `se.nameSnapshot`).
- **Plan 3 — Istorija:** `listCompletedSessions`, `deleteSession` (soft), ekran + detalj.
- **Plan 4 — Planovi:** CRUD/reorder repozitorijumi, editor, aktiviranje (dijalog za otvorenu sesiju), dupliranje.
- **Plan 5 — Export/import, podešavanja, poliranje:** zod šema, file-system/sharing, konfete, animacije kartica, toggle zvuk/vibracija, obriši istoriju.
