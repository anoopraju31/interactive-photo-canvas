import { render, screen, userEvent } from '@testing-library/react-native';

import { IconButton } from './icon-button';

describe('IconButton', () => {
  it('is exposed to screen readers by its label and calls onPress', async () => {
    const onPress = jest.fn();
    await render(<IconButton icon="rotate-ccw" accessibilityLabel="Undo" onPress={onPress} />);

    await userEvent.press(screen.getByRole('button', { name: 'Undo' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('reports the active state as selected', async () => {
    await render(<IconButton icon="edit-2" accessibilityLabel="Pen" onPress={jest.fn()} active />);

    expect(screen.getByRole('button', { name: 'Pen' })).toBeSelected();
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <IconButton icon="rotate-ccw" accessibilityLabel="Undo" onPress={onPress} disabled />,
    );

    await userEvent.press(screen.getByRole('button', { name: 'Undo' }));

    expect(onPress).not.toHaveBeenCalled();
  });
});
