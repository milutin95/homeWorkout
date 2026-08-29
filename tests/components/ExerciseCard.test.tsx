import { render, fireEvent } from '@testing-library/react-native';
import { ExerciseCard } from '../../src/features/workout/ExerciseCard';

const base = {
  name: 'Zgibovi (nadhvat)', setsLabel: '4×6–10', rir: 'RIR 1', isWeighted: true, done: false, open: false,
  badge: { text: 'Nova', kind: 'new' as const }, onToggleOpen: jest.fn(),
};

test('prikazuje ime, tagove i badge', async () => {
  const { getByText } = await render(<ExerciseCard {...base} />);
  expect(getByText('Zgibovi (nadhvat)')).toBeTruthy();
  expect(getByText('4×6–10')).toBeTruthy();
  expect(getByText('RIR 1')).toBeTruthy();
  expect(getByText('+ POJAS')).toBeTruthy();
  expect(getByText('Nova')).toBeTruthy();
});

test('tap na header poziva onToggleOpen; children vidljiv samo kad je open', async () => {
  const onToggleOpen = jest.fn();
  const { getByTestId, queryByTestId, rerender } = await render(
    <ExerciseCard {...base} onToggleOpen={onToggleOpen}><></></ExerciseCard>,
  );
  await fireEvent.press(getByTestId('ex-header'));
  expect(onToggleOpen).toHaveBeenCalledTimes(1);
  expect(queryByTestId('set-panel')).toBeNull();
  await rerender(<ExerciseCard {...base} open onToggleOpen={onToggleOpen}><></></ExerciseCard>);
  expect(getByTestId('set-panel')).toBeTruthy();
});

test('done stanje prikazuje ✓ u krugu', async () => {
  const { getByTestId } = await render(<ExerciseCard {...base} done />);
  expect(getByTestId('ex-check').props.children).toBe('✓');
});
