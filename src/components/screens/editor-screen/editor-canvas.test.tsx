/**
 * @jest-environment @shopify/react-native-skia/jestEnv.js
 */
import { render, screen } from '@testing-library/react-native';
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
        />
      </GestureHandlerRootView>,
    );

    expect(screen.getByRole('image', { name: 'Photo being edited' })).toBeOnTheScreen();
    expect(screen.getByTestId('editor-canvas')).toHaveStyle({ width: 390, height: 520 });
    const labels = screen.getAllByText(/first|second/).map((node) => node.props.children);
    expect(labels).toEqual(['first', 'second']);
  });
});
