import { initialEditorState, useEditorStore } from './index';
import { selectCanUndo, selectHasEdits, selectSelectedElement } from './selectors';
import { makeSticker, makeStroke, resetEditorStore } from './test-helpers';

const state = () => useEditorStore.getState();

describe('editor store', () => {
  beforeEach(resetEditorStore);

  it('reset restores every slice to its initial state', () => {
    state().setPhoto({ uri: 'file:///p.jpg', width: 1, height: 1 });
    state().addElement(makeSticker('s'));
    state().select('s');
    state().setTool('select');
    state().setColor('#FF4D9D');
    state().setStrokeWidth(16);

    state().reset();

    const { photo, elements, activeTool, color, strokeWidth, selectedId, past } = state();
    expect({ photo, elements, activeTool, color, strokeWidth, selectedId, past }).toEqual(
      initialEditorState,
    );
  });

  it('keeps actions working after reset', () => {
    state().reset();
    state().addElement(makeStroke('a'));

    expect(state().elements).toHaveLength(1);
  });

  it('keeps state serializable (no functions or class instances)', () => {
    state().setPhoto({ uri: 'file:///p.jpg', width: 1, height: 1 });
    state().addElement(makeStroke('a'));
    state().addElement(makeSticker('b'));

    const { photo, elements, activeTool, color, strokeWidth, selectedId, past } = state();
    const data = { photo, elements, activeTool, color, strokeWidth, selectedId, past };
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
  });
});

describe('selectors', () => {
  beforeEach(resetEditorStore);

  it('selectCanUndo reflects history', () => {
    expect(selectCanUndo(state())).toBe(false);
    state().addElement(makeStroke('a'));
    expect(selectCanUndo(state())).toBe(true);
  });

  it('selectHasEdits reflects elements', () => {
    expect(selectHasEdits(state())).toBe(false);
    state().addElement(makeStroke('a'));
    expect(selectHasEdits(state())).toBe(true);
  });

  it('selectSelectedElement returns the selected element', () => {
    state().addElement(makeSticker('s'));
    expect(selectSelectedElement(state())).toBeUndefined();

    state().select('s');

    expect(selectSelectedElement(state())).toEqual(makeSticker('s'));
  });
});
