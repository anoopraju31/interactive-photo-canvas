import { STICKER_MAX_SCALE, STICKER_MIN_SCALE } from '@/constants/canvas';
import { useEditorStore } from '@/store/editor';
import type { Point, Size, StickerElement } from '@/types/editor';
import { clamp, hitTestSticker } from '@/utils/geometry';

/**
 * What the select tool does with taps, drags and pinches (ARCHITECTURE.md §8 Sticker). Kept apart
 * from the gesture wiring so it can be tested without a device.
 *
 * A drag and a pinch running together form one session on one sticker, and the session is one undo
 * step. History is recorded on the first actual change, so a press that moves nothing adds no
 * empty undo step.
 */
export function createSelectSession() {
  let targetId: string | null = null;
  let recorded = false;
  let dragging = false;
  let pinching = false;
  let dragStart: Point = { x: 0, y: 0 };
  let pinchStartScale = 1;

  const store = () => useEditorStore.getState();

  function current(): StickerElement | null {
    const element = store().elements.find((el) => el.id === targetId);
    return element?.type === 'sticker' ? element : null;
  }

  function selected(): StickerElement | null {
    const { elements, selectedId } = store();
    const element = elements.find((el) => el.id === selectedId);
    return element?.type === 'sticker' ? element : null;
  }

  function attach(sticker: StickerElement | null): StickerElement | null {
    if (!sticker) return null;
    if (!targetId) {
      targetId = sticker.id;
      recorded = false;
      store().select(sticker.id);
    }
    return current();
  }

  function change(patch: Partial<StickerElement>) {
    if (!targetId) return;
    if (!recorded) {
      store().pushHistory();
      recorded = true;
    }
    store().updateElement(targetId, patch);
  }

  function release() {
    if (!dragging && !pinching) targetId = null;
  }

  return {
    /** Tap: select the topmost sticker under the finger, or deselect on empty canvas. */
    tap(point: Point, canvasSize: Size) {
      const hit = hitTestSticker(point, store().elements, canvasSize.width);
      if (hit) store().select(hit.id);
      else store().clearSelection();
    },

    /** Drag start at the touch-down point. Grabs the sticker under the finger, if any. */
    startDrag(point: Point, canvasSize: Size) {
      const sticker = targetId
        ? current()
        : attach(hitTestSticker(point, store().elements, canvasSize.width));
      if (!sticker) return;
      dragging = true;
      dragStart = { x: sticker.x, y: sticker.y };
    },

    /** `translation` since the drag started. The sticker's centre stays on the canvas. */
    drag(translationX: number, translationY: number, canvasSize: Size) {
      if (!dragging) return;
      change({
        x: clamp(dragStart.x + translationX, 0, canvasSize.width),
        y: clamp(dragStart.y + translationY, 0, canvasSize.height),
      });
    },

    /** Pinch start. Resizes the selected sticker wherever the fingers are, else the one under them. */
    startPinch(focal: Point, canvasSize: Size) {
      const sticker = targetId
        ? current()
        : attach(selected() ?? hitTestSticker(focal, store().elements, canvasSize.width));
      if (!sticker) return;
      pinching = true;
      pinchStartScale = sticker.scale;
    },

    /** `scale` since the pinch started, kept within the sticker scale limits. */
    pinch(scale: number) {
      if (!pinching) return;
      change({ scale: clamp(pinchStartScale * scale, STICKER_MIN_SCALE, STICKER_MAX_SCALE) });
    },

    endDrag() {
      dragging = false;
      release();
    },

    endPinch() {
      pinching = false;
      release();
    },
  };
}

export type SelectSession = ReturnType<typeof createSelectSession>;
