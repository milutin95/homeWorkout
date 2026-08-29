import { render, fireEvent } from '@testing-library/react-native';
import { SetRow } from '../../src/features/workout/SetRow';

test('SetRow prikazuje prethodni, deltu i toggle', async () => {
  const onToggleDone = jest.fn();
  const { getByText, getByTestId } = await render(
    <SetRow index={0} prevLabel="60kg×8" delta={{ text: '+2.5', kind: 'up' }} weight={62.5} reps={8} done={false}
      isWeighted={false} onWeight={jest.fn()} onReps={jest.fn()} onToggleDone={onToggleDone} />,
  );
  expect(getByText('1')).toBeTruthy();
  expect(getByText('60kg×8')).toBeTruthy();
  expect(getByText('+2.5')).toBeTruthy();
  await fireEvent.press(getByTestId('set-done-0'));
  expect(onToggleDone).toHaveBeenCalled();
});
