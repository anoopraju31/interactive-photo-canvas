import { render, screen, userEvent } from '@testing-library/react-native';

import { ConfirmDialog, type ConfirmDialogProps } from './confirm-dialog';

async function renderDialog(props: Partial<ConfirmDialogProps> = {}) {
  const onConfirm = jest.fn();
  const onCancel = jest.fn();
  const result = await render(
    <ConfirmDialog
      visible
      title="Discard this photo?"
      message="Your drawing and stickers will be lost."
      confirmLabel="Discard"
      cancelLabel="Keep editing"
      confirmVariant="danger"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
    />,
  );
  return { ...result, onConfirm, onCancel };
}

describe('ConfirmDialog', () => {
  it('shows the title, message and actions', async () => {
    await renderDialog();

    expect(screen.getByRole('header', { name: 'Discard this photo?' })).toBeOnTheScreen();
    expect(screen.getByText('Your drawing and stickers will be lost.')).toBeOnTheScreen();
    expect(screen.getByText('Keep editing')).toBeOnTheScreen();
    expect(screen.getByText('Discard')).toBeOnTheScreen();
  });

  it('calls onConfirm from the confirm button', async () => {
    const { onConfirm, onCancel } = await renderDialog();

    await userEvent.press(screen.getByText('Discard'));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('calls onCancel from the cancel button and the backdrop', async () => {
    const { onConfirm, onCancel } = await renderDialog();

    await userEvent.press(screen.getByText('Keep editing'));
    // The backdrop is hidden from screen readers while the modal panel is focused.
    await userEvent.press(
      screen.getByTestId('confirm-dialog-backdrop', { includeHiddenElements: true }),
    );

    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('renders nothing when not visible', async () => {
    await renderDialog({ visible: false });

    expect(screen.queryByText('Discard this photo?')).not.toBeOnTheScreen();
  });
});
