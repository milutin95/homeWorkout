import { render, fireEvent } from '@testing-library/react-native';
import { CompleteOverlay } from '../../src/features/workout/CompleteOverlay';

test('skriven kad je title null', async () => {
  const { queryByText } = await render(<CompleteOverlay title={null} onClose={jest.fn()} />);
  expect(queryByText('ZAVRŠENO!')).toBeNull();
});

test('prikazuje naslov i zatvara se', async () => {
  const onClose = jest.fn();
  const { getByText } = await render(<CompleteOverlay title="TRENING A" onClose={onClose} />);
  expect(getByText('ZAVRŠENO!')).toBeTruthy();
  expect(getByText('TRENING A — sve vežbe završene! 💪')).toBeTruthy();
  await fireEvent.press(getByText('NAZAD NA PLAN'));
  expect(onClose).toHaveBeenCalled();
});
