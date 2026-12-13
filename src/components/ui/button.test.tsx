import { render, screen, userEvent } from '@testing-library/react-native';

import { Button } from './button';

describe('Button', () => {
  it('calls onPress when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button label="Export" onPress={onPress} />);

    await userEvent.press(screen.getByRole('button', { name: 'Export' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', async () => {
    const onPress = jest.fn();
    await render(<Button label="Export" onPress={onPress} disabled />);

    await userEvent.press(screen.getByRole('button', { name: 'Export' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows a spinner and blocks presses while loading', async () => {
    const onPress = jest.fn();
    await render(<Button label="Export" onPress={onPress} loading />);

    const button = screen.getByRole('button', { name: 'Export' });
    await userEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.queryByText('Export')).not.toBeOnTheScreen();
    expect(button).toBeBusy();
  });
});
