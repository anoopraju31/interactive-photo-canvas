import { DEFAULT_BRUSH_SIZE } from '@/constants/brush-sizes';
import { DEFAULT_PEN_COLOR } from '@/constants/colors';

import { useEditorStore } from './index';
import { makeSticker, resetEditorStore } from './test-helpers';

const state = () => useEditorStore.getState();

describe('tool slice', () => {
  beforeEach(resetEditorStore);

  it('starts with the pen and default colour and size', () => {
    expect(state()).toMatchObject({
      activeTool: 'pen',
      color: DEFAULT_PEN_COLOR,
      strokeWidth: DEFAULT_BRUSH_SIZE,
    });
  });

  it('sets the colour and stroke width', () => {
    state().setColor('#FF4D9D');
    state().setStrokeWidth(16);

    expect(state()).toMatchObject({ color: '#FF4D9D', strokeWidth: 16 });
  });

  it('switches tools and clears the selection', () => {
    state().addElement(makeSticker('s'));
    state().setTool('select');
    state().select('s');

    state().setTool('pen');

    expect(state().activeTool).toBe('pen');
    expect(state().selectedId).toBeNull();
  });
});
