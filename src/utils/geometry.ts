import { STICKER_DEFAULT_WIDTH_RATIO } from '@/constants/canvas';
import type { Point, Rect, Size } from '@/types/editor';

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
  const width = canvasWidth * STICKER_DEFAULT_WIDTH_RATIO * scale;
  const height = natural.width > 0 ? (width * natural.height) / natural.width : 0;
  return { x: x - width / 2, y: y - height / 2, width, height };
}
