import { formatDateSr } from '../../src/lib/time';

test('formatDateSr formatira ISO datum na srpski', () => {
  expect(formatDateSr('2026-08-29')).toBe('Sub, 29 Aug 2026');
  expect(formatDateSr('2026-01-01T10:00:00.000Z')).toBe('Čet, 1 Jan 2026');
});
