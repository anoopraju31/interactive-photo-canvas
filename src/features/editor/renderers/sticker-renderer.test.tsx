import { render } from '@testing-library/react-native';

import { StickerGraphic } from '@/features/editor/stickers';
import { makeSticker } from '@/store/editor/test-helpers';

import { SelectionOutline } from './selection-outline';
import { StickerRenderer } from './sticker-renderer';

// Skia cannot decode SVG in Jest: check what would be drawn, not the pixels.
jest.mock('@/features/editor/stickers', () => ({ StickerGraphic: jest.fn(() => null) }));

jest.mock('./selection-outline', () => ({
  SelectionOutline: jest.fn(() => null),
  selectionRRect: jest.requireActual('./selection-outline').selectionRRect,
}));

const mockGraphic = StickerGraphic as jest.Mock;
const mockOutline = SelectionOutline as jest.Mock;
const CANVAS = { width: 300, height: 400 };

function drawnRect() {
  return mockGraphic.mock.lastCall?.[0].rect;
}

describe('StickerRenderer', () => {
  beforeEach(() => {
    mockGraphic.mockClear();
    mockOutline.mockClear();
  });

  it('draws the sticker centred on its position at 40% of the canvas width', async () => {
    // "yes" is 120 × 69: at 120 pt wide it is 69 pt tall.
    const element = makeSticker('a', { stickerId: 'yes', x: 150, y: 200 });
    await render(<StickerRenderer element={element} isSelected={false} canvasSize={CANVAS} />);

    expect(mockGraphic.mock.lastCall?.[0].sticker.id).toBe('yes');
    expect(drawnRect()).toEqual({ x: 90, y: 165.5, width: 120, height: 69 });
  });

  it('applies the element scale', async () => {
    const element = makeSticker('a', { stickerId: 'yes', x: 150, y: 200, scale: 2 });
    await render(<StickerRenderer element={element} isSelected={false} canvasSize={CANVAS} />);

    expect(drawnRect()).toEqual({ x: 30, y: 131, width: 240, height: 138 });
  });

  it('draws nothing for a sticker missing from the library', async () => {
    const element = makeSticker('a', { stickerId: 'gone' });
    await render(<StickerRenderer element={element} isSelected={false} canvasSize={CANVAS} />);

    expect(mockGraphic).not.toHaveBeenCalled();
  });

  it('outlines the sticker with padding only when selected', async () => {
    const element = makeSticker('a', { stickerId: 'yes', x: 150, y: 200 });
    const { rerender } = await render(
      <StickerRenderer element={element} isSelected={false} canvasSize={CANVAS} />,
    );
    expect(mockOutline).not.toHaveBeenCalled();

    await rerender(<StickerRenderer element={element} isSelected canvasSize={CANVAS} />);

    expect(mockOutline.mock.lastCall?.[0].rrect.rect).toEqual({
      x: 84,
      y: 159.5,
      width: 132,
      height: 81,
    });
  });
});
