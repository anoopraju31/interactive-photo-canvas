import { SELECTION_PADDING, STICKER_DEFAULT_WIDTH_RATIO } from '@/constants/canvas';
import { getSticker } from '@/constants/stickers';
import type { CanvasElement, Point, Rect, Size, StickerElement } from '@/types/editor';

/**
 * Largest rectangle with `content`'s aspect ratio that fits inside `container`, centred.
 * Matches Skia's `fit="contain"`, so it is where the photo is drawn on the canvas.
 * Returns an empty rect at the container centre if either size is empty.
 */
export function fitContain(content: Size, container: Size): Rect {
  if (content.width <= 0 || content.height <= 0 || container.width <= 0 || container.height <= 0) {
    return { x: container.width / 2, y: container.height / 2, width: 0, height: 0 };
  }

  const scale = Math.min(container.width / content.width, container.height / content.height);
  const width = content.width * scale;
  const height = content.height * scale;

  return {
    x: (container.width - width) / 2,
    y: (container.height - height) / 2,
    width,
    height,
  };
}

/** Photo pixels per canvas point for a photo drawn into `photoRect`. */
export function photoScale(photo: Size, photoRect: Rect): number {
  return photoRect.width > 0 ? photo.width / photoRect.width : 0;
}

/** Converts a canvas (screen) point to photo pixel coordinates. */
export function canvasToPhoto(point: Point, photo: Size, photoRect: Rect): Point {
  const scale = photoScale(photo, photoRect);
  return {
    x: (point.x - photoRect.x) * scale,
    y: (point.y - photoRect.y) * scale,
  };
}

/** Converts a photo pixel point to canvas (screen) coordinates. Inverse of `canvasToPhoto`. */
export function photoToCanvas(point: Point, photo: Size, photoRect: Rect): Point {
  const scale = photoScale(photo, photoRect);
  if (scale === 0) {
    return { x: photoRect.x, y: photoRect.y };
  }
  return {
    x: photoRect.x + point.x / scale,
    y: photoRect.y + point.y / scale,
  };
}

/** Centre point of a rectangle. */
export function rectCenter(rect: Rect): Point {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

/** Restricts `value` to the range `[min, max]`. */
export function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.min(Math.max(value, min), max);
}

/**
 * Where a sticker is drawn. `center` and `scale` come from the element; `scale` 1 is the default
 * placement size, STICKER_DEFAULT_WIDTH_RATIO of the canvas width. `natural` sets the aspect ratio.
 */
export function stickerRect(
  { x, y, scale }: Point & { scale: number },
  natural: Size,
  canvasWidth: number,
): Rect {
  'worklet';
  const width = canvasWidth * STICKER_DEFAULT_WIDTH_RATIO * scale;
  const height = natural.width > 0 ? (width * natural.height) / natural.width : 0;
  return { x: x - width / 2, y: y - height / 2, width, height };
}

/** `rect` grown by `padding` on every side. */
export function padRect(rect: Rect, padding: number): Rect {
  'worklet';
  return {
    x: rect.x - padding,
    y: rect.y - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  };
}

/** Whether `point` is inside `rect` (edges included). */
export function rectContains(rect: Rect, point: Point): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

/** Rect around a sticker where the selection outline is drawn and touches count as hits. */
export function stickerSelectionRect(sticker: StickerElement, canvasWidth: number): Rect | null {
  const definition = getSticker(sticker.stickerId);
  if (!definition) return null;
  return padRect(stickerRect(sticker, definition, canvasWidth), SELECTION_PADDING);
}

/**
 * The topmost sticker under `point`, or `null`. Later elements are drawn on top, so they win.
 * Strokes are not selectable in Phase 1.
 */
export function hitTestSticker(
  point: Point,
  elements: readonly CanvasElement[],
  canvasWidth: number,
): StickerElement | null {
  for (let i = elements.length - 1; i >= 0; i--) {
    const element = elements[i];
    if (element.type !== 'sticker') continue;
    const rect = stickerSelectionRect(element, canvasWidth);
    if (rect && rectContains(rect, point)) return element;
  }
  return null;
}
