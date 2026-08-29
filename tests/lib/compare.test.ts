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
