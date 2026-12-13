import { MAX_HISTORY } from '@/constants/canvas';

import { useEditorStore } from './index';
import { makeSticker, makeStroke, resetEditorStore } from './test-helpers';

const state = () => useEditorStore.getState();

describe('history slice', () => {
  beforeEach(resetEditorStore);

  it('undoes the last added element', () => {
    state().addElement(makeStroke('a'));
    state().addElement(makeStroke('b'));

    state().undo();

    expect(state().elements.map((el) => el.id)).toEqual(['a']);
    expect(state().past).toHaveLength(1);
  });

  it('undoes a whole gesture after one pushHistory', () => {
    state().addElement(makeSticker('s', { x: 0 }));

    state().pushHistory();
    state().updateElement('s', { x: 10 });
    state().updateElement('s', { x: 20 });
    state().updateElement('s', { x: 30 });
    state().undo();

    expect(state().elements[0]).toMatchObject({ x: 0 });
  });

  it('restores a removed element', () => {
    state().addElement(makeSticker('s'));
    state().removeElement('s');

    state().undo();

    expect(state().elements.map((el) => el.id)).toEqual(['s']);
  });

  it('does nothing when there is nothing to undo', () => {
    state().undo();

    expect(state().elements).toEqual([]);
    expect(state().past).toEqual([]);
  });

  it('clears the selection when undo removes the selected element', () => {
    state().addElement(makeSticker('s'));
    state().select('s');

    state().undo();

    expect(state().selectedId).toBeNull();
  });

  it('keeps the selection when the element survives the undo', () => {
    state().addElement(makeSticker('s'));
    state().select('s');
    state().pushHistory();
    state().updateElement('s', { scale: 2 });

    state().undo();

    expect(state().selectedId).toBe('s');
  });

  it(`keeps at most ${MAX_HISTORY} snapshots`, () => {
    for (let i = 0; i < MAX_HISTORY + 5; i++) {
      state().addElement(makeStroke(`s${i}`));
    }

    expect(state().past).toHaveLength(MAX_HISTORY);
    expect(state().past[0]).toHaveLength(5);
  });
});
