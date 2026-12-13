import { STICKER_MAX_SCALE, STICKER_MIN_SCALE } from '@/constants/canvas';
import { useEditorStore } from '@/store/editor';
import { makeSticker, makeStroke, resetEditorStore } from '@/store/editor/test-helpers';
import type { StickerElement } from '@/types/editor';

import { applyLive, createSelectSession, NO_LIVE } from './select';

// 300 pt wide canvas: a scale-1 "yes" sticker covers x 84–216, y 159.5–240.5 around (150, 200).
const CANVAS = { width: 300, height: 400 };
const ON_A = { x: 150, y: 200 };
const EMPTY = { x: 20, y: 20 };
const A_START = { x: 150, y: 200, scale: 1 };

const state = () => useEditorStore.getState();
const sticker = (id: string) => state().elements.find((el) => el.id === id) as StickerElement;
const drag = (dx: number, dy: number, scale = 1) => ({ dx, dy, scale });

function setup() {
  useEditorStore.setState({
    elements: [makeStroke('s'), makeSticker('a', { stickerId: 'yes', x: 150, y: 200 })],
  });
  return createSelectSession();
}

describe('applyLive', () => {
  it('moves and scales from the base', () => {
    expect(applyLive(A_START, drag(10, -20, 2), CANVAS)).toEqual({ x: 160, y: 180, scale: 2 });
  });

  it('keeps the centre on the canvas and the scale within limits', () => {
    expect(applyLive(A_START, drag(-500, 900, 100), CANVAS)).toEqual({
      x: 0,
      y: 400,
      scale: STICKER_MAX_SCALE,
    });
    expect(applyLive(A_START, drag(0, 0, 0.01), CANVAS).scale).toBe(STICKER_MIN_SCALE);
  });
});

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
    it('grabs and selects the sticker without touching the store until release', () => {
      const session = setup();

      expect(session.startDrag(ON_A, CANVAS)).toEqual({ id: 'a', base: A_START });
      expect(state().selectedId).toBe('a');
      expect(state().past).toHaveLength(0);
    });

    it('commits the final placement as one undo step on release', () => {
      const session = setup();
      session.startDrag(ON_A, CANVAS);

      const end = session.endDrag(drag(30, -20), CANVAS);

      expect(end).toEqual({ id: 'a', base: { x: 180, y: 180, scale: 1 }, finished: true });
      expect(sticker('a')).toMatchObject({ x: 180, y: 180 });
      expect(state().past).toHaveLength(1);

      state().undo();
      expect(sticker('a')).toMatchObject({ x: 150, y: 200 });
    });

    it('does nothing on empty canvas', () => {
      const session = setup();

      expect(session.startDrag(EMPTY, CANVAS)).toBeNull();
      expect(session.endDrag(drag(10, 10), CANVAS)).toBeNull();
      expect(sticker('a')).toMatchObject({ x: 150, y: 200 });
    });

    it('adds no undo step when nothing moved', () => {
      const session = setup();
      session.startDrag(ON_A, CANVAS);

      expect(session.endDrag(NO_LIVE, CANVAS)?.finished).toBe(true);
      expect(state().past).toHaveLength(0);
    });

    it('records a separate undo step for each gesture', () => {
      const session = setup();

      session.startDrag(ON_A, CANVAS);
      session.endDrag(drag(10, 0), CANVAS);
      session.startDrag({ x: 160, y: 200 }, CANVAS);
      session.endDrag(drag(10, 0), CANVAS);

      expect(sticker('a').x).toBe(170);
      expect(state().past).toHaveLength(2);
    });
  });

  describe('pinch', () => {
    it('resizes the selected sticker even with the fingers elsewhere', () => {
      const session = setup();
      state().select('a');

      session.startPinch(EMPTY, CANVAS);
      session.endPinch(drag(0, 0, 1.5), CANVAS);

      expect(sticker('a').scale).toBe(1.5);
    });

    it('resizes the sticker under the fingers when none is selected', () => {
      const session = setup();

      expect(session.startPinch(ON_A, CANVAS)?.id).toBe('a');
      session.endPinch(drag(0, 0, 2), CANVAS);

      expect(state().selectedId).toBe('a');
      expect(sticker('a').scale).toBe(2);
    });

    it('does nothing with no sticker selected or under the fingers', () => {
      const session = setup();

      expect(session.startPinch(EMPTY, CANVAS)).toBeNull();
      expect(session.endPinch(drag(0, 0, 2), CANVAS)).toBeNull();
      expect(sticker('a').scale).toBe(1);
    });
  });

  describe('drag and pinch together', () => {
    it('are one session and one undo step', () => {
      const session = setup();

      session.startDrag(ON_A, CANVAS);
      expect(session.startPinch(EMPTY, CANVAS)).toEqual({ id: 'a', base: A_START });

      // The pinch ends first: its scale is folded into the base, the drag goes on.
      expect(session.endPinch(drag(20, 0, 2), CANVAS)).toEqual({
        id: 'a',
        base: { x: 150, y: 200, scale: 2 },
        finished: false,
      });
      expect(state().past).toHaveLength(0);

      expect(session.endDrag(drag(40, 0), CANVAS)).toEqual({
        id: 'a',
        base: { x: 190, y: 200, scale: 2 },
        finished: true,
      });
      expect(sticker('a')).toMatchObject({ x: 190, scale: 2 });
      expect(state().past).toHaveLength(1);
    });

    it('folds the drag in when it ends first, so a new drag continues from there', () => {
      const session = setup();
      session.startPinch(ON_A, CANVAS);
      session.startDrag(ON_A, CANVAS);

      expect(session.endDrag(drag(30, 10, 1.5), CANVAS)).toEqual({
        id: 'a',
        base: { x: 180, y: 210, scale: 1 },
        finished: false,
      });

      session.startDrag({ x: 180, y: 210 }, CANVAS);
      session.endDrag(drag(5, 5, 1.5), CANVAS);
      session.endPinch(drag(0, 0, 1.5), CANVAS);

      expect(sticker('a')).toMatchObject({ x: 185, y: 215, scale: 1.5 });
      expect(state().past).toHaveLength(1);
    });
  });
});
