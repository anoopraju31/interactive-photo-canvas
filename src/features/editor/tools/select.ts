import { STICKER_MAX_SCALE, STICKER_MIN_SCALE } from '@/constants/canvas';
import { useEditorStore } from '@/store/editor';
import type { Point, Size, StickerElement } from '@/types/editor';
import { clamp, hitTestSticker } from '@/utils/geometry';

/** Where a sticker is: centre and scale. */
export type Placement = { x: number; y: number; scale: number };

/** Live gesture values: drag translation and pinch factor since each gesture started. */
export type Live = { dx: number; dy: number; scale: number };

export const NO_LIVE: Live = { dx: 0, dy: 0, scale: 1 };

/**
 * Placement after a drag and pinch, with the centre kept on the canvas and the scale within the
 * sticker limits. A worklet: the UI thread uses it every frame, the session once on release.
 */
export function applyLive(base: Placement, live: Live, canvasSize: Size): Placement {
  'worklet';
  return {
    x: clamp(base.x + live.dx, 0, canvasSize.width),
    y: clamp(base.y + live.dy, 0, canvasSize.height),
    scale: clamp(base.scale * live.scale, STICKER_MIN_SCALE, STICKER_MAX_SCALE),
  };
}

/** A running move/resize: which sticker, and its placement before the live values apply. */
export type Transforming = { id: string; base: Placement };

/**
 * After a gesture ends: `finished` with `base` = the final placement (now in the store), or the
 * session goes on with `base` folded and the ended gesture's live value to be reset.
 */
export type GestureEnd = Transforming & { finished: boolean };

/**
 * What the select tool does with taps, drags and pinches (ARCHITECTURE.md §8 Sticker). Pure JS,
 * kept apart from the gesture wiring so it can be tested without a device.
 *
 * During a drag or pinch the store is not touched: the UI thread moves a preview with the live
 * values (`use-select-tool.tsx`). On release the result is written once, as one undo step. A drag
 * and a pinch together are one session on one sticker; when one of them ends while the other goes
 * on, its live value is folded into the base so the next gesture starts from there.
 */
export function createSelectSession() {
  let target: string | null = null;
  let base: Placement = { x: 0, y: 0, scale: 1 };
  let dragging = false;
  let pinching = false;

  const store = () => useEditorStore.getState();

  function stickerById(id: string | null): StickerElement | null {
    const element = store().elements.find((el) => el.id === id);
    return element?.type === 'sticker' ? element : null;
  }

  function begin(sticker: StickerElement | null): Transforming | null {
    if (!target) {
      if (!sticker) return null;
      target = sticker.id;
      base = { x: sticker.x, y: sticker.y, scale: sticker.scale };
      store().select(sticker.id);
    }
    return { id: target, base };
  }

  /** Writes the final placement (one undo step if anything changed) and ends the session. */
  function commit(id: string, live: Live, canvasSize: Size): GestureEnd {
    const final = applyLive(base, live, canvasSize);
    target = null;
    const sticker = stickerById(id);
    const changed =
      sticker && (final.x !== sticker.x || final.y !== sticker.y || final.scale !== sticker.scale);
    if (sticker && changed) {
      store().pushHistory();
      store().updateElement(id, final);
    }
    return { id, base: final, finished: true };
  }

  return {
    /** Tap: select the topmost sticker under the finger, or deselect on empty canvas. */
    tap(point: Point, canvasSize: Size) {
      const hit = hitTestSticker(point, store().elements, canvasSize.width);
      if (hit) store().select(hit.id);
      else store().clearSelection();
    },

    /** Drag start at the touch-down point: grabs the sticker under the finger, if any. */
    startDrag(point: Point, canvasSize: Size): Transforming | null {
      const state = begin(
        target ? null : hitTestSticker(point, store().elements, canvasSize.width),
      );
      if (state) dragging = true;
      return state;
    },

    /** Pinch start: the selected sticker wherever the fingers are, else the one under them. */
    startPinch(focal: Point, canvasSize: Size): Transforming | null {
      const state = begin(
        target
          ? null
          : (stickerById(store().selectedId) ??
              hitTestSticker(focal, store().elements, canvasSize.width)),
      );
      if (state) pinching = true;
      return state;
    },

    /** Drag end, with the live values at that moment. `null` if no drag was running. */
    endDrag(live: Live, canvasSize: Size): GestureEnd | null {
      if (!dragging || !target) return null;
      dragging = false;
      if (pinching) {
        base = applyLive(base, { ...live, scale: 1 }, canvasSize);
        return { id: target, base, finished: false };
      }
      return commit(target, live, canvasSize);
    },

    /** Pinch end, with the live values at that moment. `null` if no pinch was running. */
    endPinch(live: Live, canvasSize: Size): GestureEnd | null {
      if (!pinching || !target) return null;
      pinching = false;
      if (dragging) {
        base = applyLive(base, { dx: 0, dy: 0, scale: live.scale }, canvasSize);
        return { id: target, base, finished: false };
      }
      return commit(target, live, canvasSize);
    },
  };
}

export type SelectSession = ReturnType<typeof createSelectSession>;
