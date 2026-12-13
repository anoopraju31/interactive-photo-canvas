/**
 * @jest-environment @shopify/react-native-skia/jestEnv.js
 */
import { render, screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { renderers } from '@/features/editor/renderers';
import { makeSticker, makeStroke } from '@/store/editor/test-helpers';
import type { CanvasElement } from '@/types/editor';

import { EditorCanvas } from './editor-canvas';

describe('EditorCanvas', () => {
  const original = { ...renderers };

  beforeEach(() => {
    const Label = ({ element }: { element: CanvasElement }) => <Text>{element.id}</Text>;
    renderers.stroke = Label;
    renderers.sticker = Label;
  });

  afterEach(() => {
    Object.assign(renderers, original);
  });

  it('renders at the given size with every element in order', async () => {
    await render(
      <GestureHandlerRootView>
        <EditorCanvas
          photoUri="file:///photo.jpg"
          size={{ width: 390, height: 520 }}
          elements={[makeStroke('first'), makeSticker('second')]}
          selectedId={null}
          activeTool="pen"
          onDelete={jest.fn()}
        />
      </GestureHandlerRootView>,
    );

    expect(screen.getByRole('image', { name: 'Photo being edited' })).toBeOnTheScreen();
    expect(screen.getByTestId('editor-canvas')).toHaveStyle({ width: 390, height: 520 });
    const labels = screen.getAllByText(/first|second/).map((node) => node.props.children);
    expect(labels).toEqual(['first', 'second']);
  });

  async function renderWithSelection(activeTool: 'select' | 'pen', onDelete = jest.fn()) {
    await render(
      <GestureHandlerRootView>
        <EditorCanvas
          photoUri="file:///photo.jpg"
          size={{ width: 300, height: 400 }}
          elements={[makeSticker('a', { stickerId: 'yes', x: 150, y: 200 })]}
          selectedId="a"
          activeTool={activeTool}
          onDelete={onDelete}
        />
      </GestureHandlerRootView>,
    );
    return onDelete;
  }

  it('deletes the selected sticker from its delete button', async () => {
    const onDelete = await renderWithSelection('select');

    await userEvent.press(screen.getByRole('button', { name: 'Delete sticker' }));

    expect(onDelete).toHaveBeenCalledWith('a');
  });

  it('places the delete button on the top-right corner of the selection', async () => {
    await renderWithSelection('select');

    // Selection: x 84–216, y 159.5–240.5. The 44 pt target is centred on (216, 159.5).
    expect(screen.getByTestId('selection-delete-button')).toHaveStyle({
      position: 'absolute',
      left: 194,
      top: 137.5,
    });
  });

  it('hides the delete button outside the select tool', async () => {
    await renderWithSelection('pen');

    expect(screen.queryByRole('button', { name: 'Delete sticker' })).not.toBeOnTheScreen();
  });

  it('shows a spinner while the photo loads', async () => {
    await renderWithSelection('pen');

    expect(screen.getByLabelText('Loading photo')).toBeOnTheScreen();
  });
});
