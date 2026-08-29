import { render } from '@testing-library/react-native';
import { Tag } from '../../src/components/Tag';

test('Tag prikazuje tekst', async () => {
  const { getByText } = await render(<Tag color="accent">4×6–8</Tag>);
  expect(getByText('4×6–8')).toBeTruthy();
});
