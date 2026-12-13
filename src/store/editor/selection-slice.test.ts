import { useEditorStore } from './index';
import { makeSticker, resetEditorStore } from './test-helpers';

const state = () => useEditorStore.getState();

describe('selection slice', () => {
  beforeEach(resetEditorStore);

  it('selects an existing element', () => {
    state().addElement(makeSticker('s'));

    state().select('s');

    expect(state().selectedId).toBe('s');
  });

  it('ignores selecting an unknown id', () => {
    state().select('missing');

    expect(state().selectedId).toBeNull();
  });

  it('clears the selection', () => {
    state().addElement(makeSticker('s'));
    state().select('s');

    state().clearSelection();

    expect(state().selectedId).toBeNull();
  });
});
