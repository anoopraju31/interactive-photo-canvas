import { render, screen, userEvent } from '@testing-library/react-native';

import { EditorTopBar } from './editor-top-bar';

describe('EditorTopBar', () => {
  it('undoes when there is something to undo', async () => {
    const onUndo = jest.fn();
    await render(<EditorTopBar canUndo onUndo={onUndo} />);

    await userEvent.press(screen.getByRole('button', { name: 'Undo' }));

    expect(onUndo).toHaveBeenCalled();
  });

  it('disables undo when there is nothing to undo', async () => {
    await render(<EditorTopBar canUndo={false} onUndo={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

  it('disables discard and export until they are wired', async () => {
    await render(<EditorTopBar canUndo={false} onUndo={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Export' })).toBeDisabled();
  });

  it('calls discard and export when provided', async () => {
    const onDiscard = jest.fn();
    const onExport = jest.fn();
    await render(
      <EditorTopBar canUndo={false} onUndo={jest.fn()} onDiscard={onDiscard} onExport={onExport} />,
    );

    await userEvent.press(screen.getByRole('button', { name: 'Discard' }));
    await userEvent.press(screen.getByRole('button', { name: 'Export' }));

    expect(onDiscard).toHaveBeenCalled();
    expect(onExport).toHaveBeenCalled();
  });
});
