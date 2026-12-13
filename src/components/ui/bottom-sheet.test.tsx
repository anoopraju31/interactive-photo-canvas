import { render, screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { BottomSheet } from './bottom-sheet';

describe('BottomSheet', () => {
  it('shows the title and content when visible', async () => {
    await render(
      <BottomSheet visible title="Stickers" onClose={jest.fn()}>
        <Text>content</Text>
      </BottomSheet>,
    );

    expect(screen.getByRole('header', { name: 'Stickers' })).toBeOnTheScreen();
    expect(screen.getByText('content')).toBeOnTheScreen();
  });

  it('renders nothing when hidden', async () => {
    await render(
      <BottomSheet visible={false} title="Stickers" onClose={jest.fn()}>
        <Text>content</Text>
      </BottomSheet>,
    );

    expect(screen.queryByText('content')).not.toBeOnTheScreen();
  });

  it('closes on a backdrop tap', async () => {
    const onClose = jest.fn();
    await render(
      <BottomSheet visible title="Stickers" onClose={onClose}>
        <Text>content</Text>
      </BottomSheet>,
    );

    await userEvent.press(
      screen.getByTestId('bottom-sheet-backdrop', { includeHiddenElements: true }),
    );

    expect(onClose).toHaveBeenCalled();
  });
});
