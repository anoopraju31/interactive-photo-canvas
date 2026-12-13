import { useEditorStore } from './index';
import { makeSticker, makeStroke, resetEditorStore } from './test-helpers';

const state = () => useEditorStore.getState();

describe('document slice', () => {
  beforeEach(resetEditorStore);

  it('sets the photo', () => {
    state().setPhoto({ uri: 'file:///p.jpg', width: 1536, height: 2048 });

    expect(state().photo).toEqual({ uri: 'file:///p.jpg', width: 1536, height: 2048 });
  });

  it('adds elements in draw order and records history', () => {
    state().addElement(makeStroke('a'));
    state().addElement(makeSticker('b'));

    expect(state().elements.map((el) => el.id)).toEqual(['a', 'b']);
    expect(state().past).toEqual([[], [makeStroke('a')]]);
  });

  it('updates an element without recording history', () => {
    state().addElement(makeSticker('s'));
    const pastLength = state().past.length;

    state().updateElement('s', { x: 50, scale: 2 });

    expect(state().elements[0]).toMatchObject({ id: 's', x: 50, y: 100, scale: 2 });
    expect(state().past).toHaveLength(pastLength);
  });

  it('leaves other elements untouched on update', () => {
    state().addElement(makeSticker('a'));
    state().addElement(makeSticker('b'));
    const before = state().elements[0];

    state().updateElement('b', { x: 1 });

    expect(state().elements[0]).toBe(before);
  });

  it('removes an element, records history and clears its selection', () => {
    state().addElement(makeSticker('a'));
    state().addElement(makeSticker('b'));
    state().select('b');

    state().removeElement('b');

    expect(state().elements.map((el) => el.id)).toEqual(['a']);
    expect(state().selectedId).toBeNull();
    expect(state().past).toHaveLength(3);
  });

  it('keeps another selection when removing a different element', () => {
    state().addElement(makeSticker('a'));
    state().addElement(makeSticker('b'));
    state().select('a');

    state().removeElement('b');

    expect(state().selectedId).toBe('a');
  });

  it('ignores removing an unknown id', () => {
    state().addElement(makeSticker('a'));

    state().removeElement('missing');

    expect(state().elements).toHaveLength(1);
    expect(state().past).toHaveLength(1);
  });

  it('clears all elements as one undoable step', () => {
    state().addElement(makeStroke('a'));
    state().addElement(makeSticker('b'));
    state().select('b');

    state().clearElements();

    expect(state().elements).toEqual([]);
    expect(state().selectedId).toBeNull();
    state().undo();
    expect(state().elements.map((el) => el.id)).toEqual(['a', 'b']);
  });

  it('does not record history when clearing an empty canvas', () => {
    state().clearElements();

    expect(state().past).toEqual([]);
  });
});
