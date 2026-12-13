import { useEditorStore } from '@/store/editor';
import { resetEditorStore } from '@/store/editor/test-helpers';

import { buildSticker, placeSticker } from './sticker';

describe('buildSticker', () => {
  it('places the sticker at the canvas centre at default size', () => {
    const sticker = buildSticker('wow', { width: 300, height: 400 });

    expect(sticker).toMatchObject({
      type: 'sticker',
      stickerId: 'wow',
      x: 150,
      y: 200,
      scale: 1,
      rotation: 0,
    });
    expect(sticker.id).toEqual(expect.any(String));
  });

  it('gives every sticker its own id', () => {
    const size = { width: 100, height: 100 };

    expect(buildSticker('wow', size).id).not.toBe(buildSticker('wow', size).id);
  });
});

describe('placeSticker', () => {
  beforeEach(resetEditorStore);

  it('adds the sticker, switches to select and selects it', () => {
    const sticker = placeSticker('yes', { width: 200, height: 100 });
    const state = useEditorStore.getState();

    expect(state.elements).toEqual([sticker]);
    expect(state.activeTool).toBe('select');
    expect(state.selectedId).toBe(sticker.id);
  });

  it('is one undo step', () => {
    placeSticker('yes', { width: 200, height: 100 });

    useEditorStore.getState().undo();

    expect(useEditorStore.getState().elements).toEqual([]);
  });
});
