import { render, screen, userEvent } from '@testing-library/react-native';

import { useEditorStore } from '@/store/editor';
import { makeStroke, resetEditorStore } from '@/store/editor/test-helpers';

import { Toolbar } from './toolbar';

const state = () => useEditorStore.getState();

describe('Toolbar', () => {
  beforeEach(resetEditorStore);

  it('marks the active tool and switches tools', async () => {
    await render(<Toolbar />);

    expect(screen.getByRole('button', { name: 'Pen' })).toBeSelected();

    await userEvent.press(screen.getByRole('button', { name: 'Select' }));

    expect(state().activeTool).toBe('select');
    expect(screen.getByRole('button', { name: 'Select' })).toBeSelected();
  });

  it('keeps stickers disabled until the sticker sheet exists', async () => {
    await render(<Toolbar />);

    expect(screen.getByRole('button', { name: 'Stickers' })).toBeDisabled();
  });

  it('disables clear all on an empty canvas', async () => {
    await render(<Toolbar />);

    expect(screen.getByRole('button', { name: 'Clear all' })).toBeDisabled();
  });

  it('clears everything after confirming', async () => {
    state().addElement(makeStroke('a'));
    await render(<Toolbar />);

    await userEvent.press(screen.getByRole('button', { name: 'Clear all' }));
    expect(screen.getByText('Clear everything?')).toBeOnTheScreen();

    await userEvent.press(screen.getByText('Clear'));

    expect(state().elements).toEqual([]);
    expect(screen.queryByText('Clear everything?')).not.toBeOnTheScreen();
  });

  it('keeps the elements when cancelled', async () => {
    state().addElement(makeStroke('a'));
    await render(<Toolbar />);

    await userEvent.press(screen.getByRole('button', { name: 'Clear all' }));
    await userEvent.press(screen.getByText('Cancel'));

    expect(state().elements).toHaveLength(1);
    expect(screen.queryByText('Clear everything?')).not.toBeOnTheScreen();
  });
});
