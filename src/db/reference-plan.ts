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
