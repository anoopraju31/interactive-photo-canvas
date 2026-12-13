import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { makeSticker, makeStroke } from '@/store/editor/test-helpers';
import type { CanvasElement } from '@/types/editor';

import { CanvasElementView, renderers } from './index';
import type { ElementRendererProps } from './types';

const SIZE = { width: 300, height: 400 };

describe('renderer registry', () => {
  const original = { ...renderers };

  beforeEach(() => {
    renderers.stroke = ({ element, isSelected }: ElementRendererProps<CanvasElement>) => (
      <Text>{`stroke ${element.id} ${isSelected}`}</Text>
    );
    renderers.sticker = ({ element, isSelected }: ElementRendererProps<CanvasElement>) => (
      <Text>{`sticker ${element.id} ${isSelected}`}</Text>
    );
  });

  afterEach(() => {
    Object.assign(renderers, original);
  });

  it('has a renderer for every element type', () => {
    expect(Object.keys(original).sort()).toEqual(['sticker', 'stroke']);
  });

  it('draws each element with the renderer for its type', async () => {
    await render(
      <>
        <CanvasElementView element={makeStroke('a')} isSelected={false} canvasSize={SIZE} />
        <CanvasElementView element={makeSticker('b')} isSelected canvasSize={SIZE} />
      </>,
    );

    expect(screen.getByText('stroke a false')).toBeOnTheScreen();
    expect(screen.getByText('sticker b true')).toBeOnTheScreen();
  });
});
