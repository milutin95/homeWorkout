# Kućna teretana — mobilna aplikacija (MVP) — dizajn

Datum: 2026-08-29
Referenca: `docs/reference/mvp-reference.html` (web prototip; vizuelni i funkcionalni uzor)

## 1. Cilj i obim

Mobilna aplikacija (Android prioritet, iOS radi „besplatno") za praćenje snažnih treninga po unapred definisanom planu: dani → blokovi → vežbe, unos težine i ponavljanja po setu, odmor-timer, istorija i poređenje sa prethodnim treningom.

U odnosu na web referencu MVP dodaje:
- više planova, potpuno editabilnih u aplikaciji (dani, blokovi, vežbe, redosled)
- lokalnu bazu spremnu za budući cloud sync (UUID, `createdAt/updatedAt/deletedAt`)
- odmor-timer koji radi i u pozadini (lokalna notifikacija + zvuk/vibracija)
- export/import svih podataka u JSON

Van obima MVP-a: nalog/cloud sync, svetla tema, grafikoni napretka, E2E testovi, iOS-specifično poliranje.

## 2. Tehnologija

- React Native + **Expo** (najnoviji stabilan SDK), TypeScript
- **Expo Router** — navigacija (tab bar + stack/modali)
- **expo-sqlite + Drizzle ORM** — podaci, tipizirane šeme, migracije
- **TanStack Query** — keš i invalidacija nad repozitorijumima
- **Zustand** — UI stanje (izabrani dan, otvorene kartice, timer)
- **expo-notifications** — zakazana notifikacija za kraj odmora (Android kanal „Odmor", zvuk + vibracija)
- **expo-av** — beep u prednjem planu
- **expo-file-system, expo-sharing, expo-document-picker** — export/import
- **zod** — validacija import JSON-a
- **react-native-draggable-flatlist** — reorder u editoru plana
- **expo-font** — Bebas Neue + DM Sans kao lokalni fontovi
- **Jest + @testing-library/react-native**, `better-sqlite3` za DB testove

Napomena: Expo Go na Androidu ograničava notifikacije; rano se pravi dev build (`expo-dev-client`, EAS ili lokalno).

## 3. Struktura aplikacije i navigacija

Donji tab bar, 3 taba:

1. **Trening** (početni) — header (logo „KUĆNA.", datum, globalni progress `done / total` za aktivni plan), horizontalni čipovi dana aktivnog plana, ispod lista blokova i vežbi izabranog dana (kartice kao u referenci). Dugme ↺ resetuje dan (briše otvorenu sesiju, uz potvrdu).
2. **Istorija** — lista završenih sesija (datum, naziv dana, plan), tap → detalj sa setovima (pilule `1. 60kg × 8`, za pojas `+10kg × 8`). Swipe/long-press → obriši sesiju (potvrda).
3. **Planovi** — lista planova sa oznakom aktivnog; ➕ novi, dupliraj, obriši, aktiviraj. Tap → editor plana. Na dnu sekcija **Podešavanja**: export, import, zvuk/vibracija, „obriši celu istoriju".

Globalno:
- **Timer traka** iznad tab bara, vidljiva na svim ekranima dok traje (naziv vežbe, `m:ss`, progress linija, PRESKOČI; ≤10 s prelazi u crveno).
- **Overlay „ZAVRŠENO!"** sa konfetama kad se završe sve vežbe dana.

Vizuelni identitet 1:1 sa referencom: tamna tema (`#0a0a0f` pozadina, `#111118` površine), akcenti `#c8ff00` / `#ff4d6d` / `#ffb700` / `#00d4ff`, Bebas Neue za naslove, DM Sans za tekst. Tokeni u `theme.ts`.

## 4. Model podataka (SQLite / Drizzle)

Sve tabele: `id TEXT PK (UUID v4)`, `createdAt`, `updatedAt` (ISO string), `deletedAt` (null = aktivno; soft delete). Sve čitanje filtrira `deletedAt IS NULL`.

| Tabela | Kolone (pored zajedničkih) |
|---|---|
| `plans` | `name`, `isActive` (tačno jedan aktivan) |
| `days` | `planId`, `label` („UTO"), `title` („TRENING A"), `subtitle`, `color`, `sortOrder` |
| `blocks` | `dayId`, `label` („A"), `color`, `restLabel` („90–120 s"), `sortOrder` |
| `exercises` | `blockId`, `name`, `setCount`, `repRangeMin`, `repRangeMax`, `rir` (tekst, npr. „1–2", „0*", može null), `restSec`, `isWeighted` (pojas), `sortOrder` |
| `sessions` | `planId`, `dayId`, `dayTitleSnapshot`, `startedAt`, `completedAt` (null = u toku), `notes` |
| `session_exercises` | `sessionId`, `exerciseId`, `nameSnapshot`, `isWeightedSnapshot`, `restSecSnapshot`, `sortOrder`, `done`, `note` |
| `session_sets` | `sessionExerciseId`, `setIndex`, `weight` (REAL, null), `reps` (INTEGER, null), `done` |

Odluke:
- **Snapshotovi u sesiji** čuvaju istoriju čitljivom i posle izmene/brisanja vežbe iz plana.
- **Otvorena sesija (`completedAt IS NULL`) je jedini izvor stanja „trenutni trening"** za taj dan. Po danu postoji najviše jedna otvorena sesija. Nema posebnog `done/sets/notes` stanja kao u referenci.
- **Prethodni trening** za vežbu = poslednja završena sesija istog `dayId` koja sadrži `session_exercise` sa istim `exerciseId`; ako nema (npr. vežba prekopirana u novi plan), fallback po `nameSnapshot` unutar istog plana.
- Istorija bez gornjeg limita.
- Seed pri prvom pokretanju: plan „Kućna teretana" iz reference (UTO/ČET/NED, 3 bloka + blok D nedeljom), aktivan.

Export JSON: `{ version: 1, exportedAt, plans, days, blocks, exercises, sessions, session_exercises, session_sets }` (uključujući soft-deleted zapise). Import: validacija zod šemom → potvrda korisnika → transakcija: obriši sve, upiši sve („zameni sve"). Verzija se proverava; nepoznata verzija = odbij sa porukom.

## 5. Slojevi i tok podataka

```
db/            Drizzle šema, migracije, seed, konekcija
repositories/  čiste async funkcije nad DB (jedini sloj koji zna SQL)
hooks/         TanStack Query wrapperi (useActivePlan, useOpenSession(dayId), usePreviousSets…)
stores/        Zustand: uiStore (izabrani dan, otvorene kartice), timerStore
services/      restTimer (notifikacije, endsAt), exportImport, audio
features/      ekrani i komponente po domenu: workout/, history/, plans/, settings/
components/    zajedničke UI komponente (Tag, Badge, ProgressBar, NumberInput…)
lib/           čista logika: compareSets, exerciseBadge, progress, formatiranje
```

Ključni repozitorijumi: `getActivePlanWithDays`, `getDayWithBlocks(dayId)`, `getOrCreateOpenSession(dayId)`, `updateSet(setId, {weight?, reps?, done?})`, `setExerciseDone(sessionExerciseId, done)`, `updateExerciseNote`, `completeSession(sessionId)`, `discardOpenSession(dayId)`, `getPreviousSession(dayId, exerciseId, nameFallback)`, `listCompletedSessions`, `deleteSession`, plan CRUD (`createPlan`, `duplicatePlan`, `setActivePlan`, `softDelete*`, `reorder*`), `exportAll`, `importAll`.

### Trening — ponašanje

- Otvaranje dana → `getOrCreateOpenSession`: ako ne postoji, kreira sesiju + `session_exercises` (snapshot) + `setCount` praznih setova. Ako je plan izmenjen dok je sesija otvorena, sesija ostaje kakva je; izmene se vide u sledećoj sesiji.
- Unos težine/ponavljanja → `updateSet` (debounce 300 ms). Delta po setu = `compareSets(prev, curr)` → `+2.5` / `-2.5` / `=` / prazno.
- Čekiranje seta → ako su svi setovi `done` → vežba `done` → **timer start** sa `restSecSnapshot` → ako su sve vežbe `done` → `completeSession` → overlay „ZAVRŠENO!". Odčekiranje seta vraća vežbu u nije-done.
- „Završi sve ✓" = svi setovi done + isto što gore.
- Badge na kartici = `exerciseBadge(prevSets, currSets)`: `Nova` (nema prethodnog) / `Preth: Xkg` (ima prethodni, nema unosa) / `↑ Xkg` / `= Xkg` / `↓ Xkg` (poređenje maksimalne težine).
- Progress: po danu `done vežbe / ukupno` iz otvorene sesije (0 ako nema sesije); globalno zbir po danima aktivnog plana. Čip dana dobija „completed" stil kada su sve vežbe done.
- Reset dana (↺) → potvrda → `discardOpenSession`.

### Timer

- `timerStore`: `{ endsAt: number | null, totalSec, exerciseName, notificationId }`.
- Start: `endsAt = Date.now() + restSec*1000`; otkaži prethodnu notifikaciju; zakaži novu za `endsAt` (kanal „Odmor", zvuk + vibracija, naslov „Odmor završen", telo = naziv vežbe). UI računa preostalo iz `endsAt - now` na svakih 250 ms.
- Isticanje u prednjem planu → beep (`expo-av`, 3 kratka tona) + vibracija + sakrij traku. Isticanje u pozadini → notifikacija; pri povratku u app traka je već sakrivena.
- Preskoči → otkaži notifikaciju, `endsAt = null`.
- Bez dozvole za notifikacije → timer radi samo u prednjem planu; u Podešavanjima poruka sa dugmetom za ponovni zahtev dozvole.

### Planovi — editor

- Lista planova → editor plana (naziv; lista dana, reorder) → dan (label, title, subtitle, boja iz palete; lista blokova, reorder) → blok (label, boja, restLabel; lista vežbi, reorder) → vežba (forma: ime, broj setova 1–10, opseg ponavljanja min–max, RIR tekst, odmor sek, pojas toggle).
- Brisanje = soft delete uz potvrdu. Brisanje aktivnog plana nije dozvoljeno dok je jedini; inače aktivira prvi preostali.
- Aktiviranje drugog plana dok postoji otvorena sesija → dijalog: „Odbaci trening u toku?" (odbaci / otkaži).
- Dupliraj plan = duboka kopija sa novim ID-evima, `name + " (kopija)"`.

## 6. Greške

- Repozitorijumi bacaju; hooks/mutacije hvataju → toast „Nije sačuvano, probaj ponovo" + `console.error`. Nema tihog gutanja.
- Import: zod greška → poruka sa razlogom, baza netaknuta; transakcija garantuje sve-ili-ništa.
- Notifikacije: odbijena dozvola je očekivano stanje, ne greška — degradacija opisana gore.
- Audio inicijalizacija u try/catch (kao referenca), nedostupan zvuk ne blokira timer.

## 7. Testiranje

- **Čista logika** (`lib/`): `compareSets`, `exerciseBadge`, progress, timer matematika (`remaining(endsAt, now)`), formatiranje datuma/setova, zod šema export/import.
- **Repozitorijumi** nad in-memory SQLite (`better-sqlite3`, isti Drizzle kod): kreiranje sesije iz plana (broj setova, snapshotovi), završetak sesije, prethodni trening (po ID-u i fallback po imenu), soft delete nevidljiv u čitanju, export→import round-trip, dupliranje plana.
- **Komponente**: `ExerciseCard` (unos → mutacija; čekiranje svih → done + timer start), `TimerBar`, osnovni tok `PlanEditor`.
- Ručna provera na Android telefonu (Expo Go za UI, dev build za notifikacije).

## 8. Milestone-i

1. **Skeleton** — Expo projekat, tema/fontovi, tab bar, DB + migracije + seed, prikaz aktivnog plana (read-only). Izgleda kao referenca na telefonu.
2. **Trening** — sesija, unos setova, čekiranje, badge/delta, progress, završetak + overlay, reset dana.
3. **Timer** — traka, endsAt logika, notifikacija, beep/vibracija, dev build.
4. **Istorija** — lista, detalj, brisanje sesije.
5. **Planovi** — lista, aktiviranje, dupliranje, editor (dani/blokovi/vežbe, reorder).
6. **Export/import + Podešavanja + poliranje** — JSON export/share, import sa validacijom, zvuk/vibracija toggle, obriši istoriju, animacije kartica/konfete.
