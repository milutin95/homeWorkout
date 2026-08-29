import { dayProgress } from '../../src/lib/progress';

test('dayProgress', () => {
  expect(dayProgress([])).toEqual({ done: 0, total: 0, ratio: 0, complete: false });
  expect(dayProgress([true, false, false, true])).toEqual({ done: 2, total: 4, ratio: 0.5, complete: false });
  expect(dayProgress([true, true])).toEqual({ done: 2, total: 2, ratio: 1, complete: true });
});
