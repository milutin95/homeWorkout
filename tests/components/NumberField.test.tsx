import { render, fireEvent, act } from '@testing-library/react-native';
import { NumberField } from '../../src/components/NumberField';

jest.useFakeTimers();

test('commit posle debounce-a kao broj; prazno → null', async () => {
  const onCommit = jest.fn();
  const { getByTestId } = await render(<NumberField value={null} onCommit={onCommit} placeholder="kg" step={0.5} testID="w" />);
  await fireEvent.changeText(getByTestId('w'), '62,5');
  await act(() => { jest.advanceTimersByTime(300); });
  expect(onCommit).toHaveBeenLastCalledWith(62.5);
  await fireEvent.changeText(getByTestId('w'), '');
  await act(() => { jest.advanceTimersByTime(300); });
  expect(onCommit).toHaveBeenLastCalledWith(null);
});

test('prikazuje početnu vrednost', async () => {
  const { getByTestId } = await render(<NumberField value={60} onCommit={jest.fn()} placeholder="kg" step={0.5} testID="w" />);
  expect(getByTestId('w').props.value).toBe('60');
});
