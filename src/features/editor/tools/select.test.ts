import { STICKER_MAX_SCALE, STICKER_MIN_SCALE } from '@/constants/canvas';
import { useEditorStore } from '@/store/editor';
import { makeSticker, makeStroke, resetEditorStore } from '@/store/editor/test-helpers';
import type { StickerElement } from '@/types/editor';

import { createSelectSession } from './select';

// 300 pt wide canvas: a scale-1 "yes" sticker covers x 84–216, y 159.5–240.5 around (150, 200).
const CANVAS = { width: 300, height: 400 };
const ON_A = { x: 150, y: 200 };
const EMPTY = { x: 20, y: 20 };

const state = () => useEditorStore.getState();
const sticker = (id: string) => state().elements.find((el) => el.id === id) as StickerElement;

function setup() {
  useEditorStore.setState({
    elements: [makeStroke('s'), makeSticker('a', { stickerId: 'yes', x: 150, y: 200 })],
  });
  return createSelectSession();
}

describe('select session', () => {
  beforeEach(resetEditorStore);

  describe('tap', () => {
    it('selects the sticker under the finger', () => {
      setup().tap(ON_A, CANVAS);

      expect(state().selectedId).toBe('a');
    });

    it('deselects on empty canvas', () => {
      const session = setup();
      state().select('a');

      session.tap(EMPTY, CANVAS);

      expect(state().selectedId).toBeNull();
    });
  });

  describe('drag', () => {
    it('selects and moves the sticker as one undo step', () => {
      const session = setup();

      session.startDrag(ON_A, CANVAS);
      session.drag(10, 5, CANVAS);
      session.drag(30, -20, CANVAS);
      session.endDrag();

      expect(state().selectedId).toBe('a');
      expect(sticker('a')).toMatchObject({ x: 180, y: 180 });
      expect(state().past).toHaveLength(1);

      state().undo();
      expect(sticker('a')).toMatchObject({ x: 150, y: 200 });
    });

    it('keeps the sticker centre on the canvas', () => {
      const session = setup();

      session.startDrag(ON_A, CANVAS);
      session.drag(-500, 900, CANVAS);

      expect(sticker('a')).toMatchObject({ x: 0, y: 400 });
    });

    it('does nothing on empty canvas', () => {
      const session = setup();

      session.startDrag(EMPTY, CANVAS);
      session.drag(10, 10, CANVAS);
      session.endDrag();

      expect(sticker('a')).toMatchObject({ x: 150, y: 200 });
      expect(state().past).toHaveLength(0);
    });

    it('adds no undo step when nothing moved', () => {
      const session = setup();

      session.startDrag(ON_A, CANVAS);
      session.endDrag();

      expect(state().past).toHaveLength(0);
    });

    it('records a separate undo step for each gesture', () => {
      const session = setup();

      session.startDrag(ON_A, CANVAS);
      session.drag(10, 0, CANVAS);
      session.endDrag();
      session.startDrag({ x: 160, y: 200 }, CANVAS);
      session.drag(10, 0, CANVAS);
      session.endDrag();

      expect(sticker('a').x).toBe(170);
      expect(state().past).toHaveLength(2);
    });
  });

  describe('pinch', () => {
    it('resizes the selected sticker even with the fingers elsewhere', () => {
      const session = setup();
      state().select('a');

      session.startPinch(EMPTY, CANVAS);
      session.pinch(1.5);
      session.endPinch();

      expect(sticker('a').scale).toBe(1.5);
    });

    it('resizes the sticker under the fingers when none is selected', () => {
      const session = setup();

      session.startPinch(ON_A, CANVAS);
      session.pinch(2);
      session.endPinch();

      expect(state().selectedId).toBe('a');
      expect(sticker('a').scale).toBe(2);
    });

    it('keeps the scale within the limits', () => {
      const session = setup();

      session.startPinch(ON_A, CANVAS);
      session.pinch(100);
      expect(sticker('a').scale).toBe(STICKER_MAX_SCALE);

      session.pinch(0.01);
      expect(sticker('a').scale).toBe(STICKER_MIN_SCALE);
    });

    it('does nothing with no sticker selected or under the fingers', () => {
      const session = setup();

      session.startPinch(EMPTY, CANVAS);
      session.pinch(2);

      expect(sticker('a').scale).toBe(1);
    });
  });

  it('treats a drag and pinch together as one undo step on one sticker', () => {
    const session = setup();

    session.startDrag(ON_A, CANVAS);
    session.startPinch(EMPTY, CANVAS);
    session.drag(20, 0, CANVAS);
    session.pinch(2);
    session.endPinch();
    session.drag(40, 0, CANVAS);
    session.endDrag();

    expect(sticker('a')).toMatchObject({ x: 190, scale: 2 });
    expect(state().past).toHaveLength(1);
  });
});
