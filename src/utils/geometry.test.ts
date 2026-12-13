import { makeSticker, makeStroke } from '@/store/editor/test-helpers';

import {
  canvasToPhoto,
  clamp,
  fitContain,
  hitTestSticker,
  padRect,
  photoScale,
  photoToCanvas,
  rectCenter,
  rectContains,
  stickerRect,
} from './geometry';

describe('fitContain', () => {
  it('letterboxes a landscape photo in a portrait container', () => {
    expect(fitContain({ width: 2000, height: 1000 }, { width: 400, height: 800 })).toEqual({
      x: 0,
      y: 300,
      width: 400,
      height: 200,
    });
  });

  it('pillarboxes a portrait photo in a wide container', () => {
    expect(fitContain({ width: 1000, height: 2000 }, { width: 800, height: 400 })).toEqual({
      x: 300,
      y: 0,
      width: 200,
      height: 400,
    });
  });

  it('fills the container exactly when aspect ratios match', () => {
    expect(fitContain({ width: 1536, height: 2048 }, { width: 300, height: 400 })).toEqual({
      x: 0,
      y: 0,
      width: 300,
      height: 400,
    });
  });

  it('scales small content up to fit', () => {
    expect(fitContain({ width: 10, height: 10 }, { width: 100, height: 200 })).toEqual({
      x: 0,
      y: 50,
      width: 100,
      height: 100,
    });
  });

  it.each([
    [
      { width: 0, height: 100 },
      { width: 400, height: 800 },
    ],
    [
      { width: 100, height: 100 },
      { width: 0, height: 0 },
    ],
  ])('returns an empty rect for empty sizes (%o in %o)', (content, container) => {
    expect(fitContain(content, container)).toEqual({
      x: container.width / 2,
      y: container.height / 2,
      width: 0,
      height: 0,
    });
  });
});

describe('canvas ↔ photo coordinates', () => {
  const photo = { width: 2000, height: 1000 };
  const photoRect = { x: 0, y: 300, width: 400, height: 200 };

  it('computes photo pixels per canvas point', () => {
    expect(photoScale(photo, photoRect)).toBe(5);
    expect(photoScale(photo, { ...photoRect, width: 0 })).toBe(0);
  });

  it('maps the photo rect corners to the photo corners', () => {
    expect(canvasToPhoto({ x: 0, y: 300 }, photo, photoRect)).toEqual({ x: 0, y: 0 });
    expect(canvasToPhoto({ x: 400, y: 500 }, photo, photoRect)).toEqual({ x: 2000, y: 1000 });
  });

  it('maps a point inside the photo', () => {
    expect(canvasToPhoto({ x: 100, y: 350 }, photo, photoRect)).toEqual({ x: 500, y: 250 });
  });

  it('round-trips photo → canvas → photo', () => {
    const point = { x: 1234, y: 567 };
    const back = canvasToPhoto(photoToCanvas(point, photo, photoRect), photo, photoRect);
    expect(back.x).toBeCloseTo(point.x);
    expect(back.y).toBeCloseTo(point.y);
  });

  it('maps to the rect origin when the rect is empty', () => {
    const empty = { x: 10, y: 20, width: 0, height: 0 };
    expect(photoToCanvas({ x: 5, y: 5 }, photo, empty)).toEqual({ x: 10, y: 20 });
  });
});

describe('rectCenter', () => {
  it('returns the centre point', () => {
    expect(rectCenter({ x: 10, y: 20, width: 100, height: 50 })).toEqual({ x: 60, y: 45 });
  });
});

describe('clamp', () => {
  it.each([
    [5, 0, 10, 5],
    [-1, 0, 10, 0],
    [11, 0, 10, 10],
  ])('clamp(%d, %d, %d) = %d', (value, min, max, expected) => {
    expect(clamp(value, min, max)).toBe(expected);
  });
});

describe('stickerRect', () => {
  it('centres the sticker at 40% of the canvas width at scale 1, keeping the aspect ratio', () => {
    expect(stickerRect({ x: 200, y: 300, scale: 1 }, { width: 120, height: 60 }, 400)).toEqual({
      x: 120,
      y: 260,
      width: 160,
      height: 80,
    });
  });

  it('scales around the centre', () => {
    expect(stickerRect({ x: 200, y: 300, scale: 2 }, { width: 100, height: 100 }, 400)).toEqual({
      x: 40,
      y: 140,
      width: 320,
      height: 320,
    });
  });

  it('has no height for an empty natural size', () => {
    expect(stickerRect({ x: 0, y: 0, scale: 1 }, { width: 0, height: 0 }, 400).height).toBe(0);
  });
});

describe('padRect and rectContains', () => {
  it('grows a rect on every side', () => {
    expect(padRect({ x: 10, y: 20, width: 30, height: 40 }, 5)).toEqual({
      x: 5,
      y: 15,
      width: 40,
      height: 50,
    });
  });

  it('includes points on the edges and excludes points outside', () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };

    expect(rectContains(rect, { x: 10, y: 0 })).toBe(true);
    expect(rectContains(rect, { x: 5, y: 5 })).toBe(true);
    expect(rectContains(rect, { x: 10.1, y: 5 })).toBe(false);
  });
});

describe('hitTestSticker', () => {
  // On a 300 pt canvas a scale-1 sticker is 120 pt wide; "yes" (120 × 69) is 120 × 69 pt,
  // plus 6 pt selection padding: x 84–216, y 159.5–240.5 around (150, 200).
  const CANVAS_WIDTH = 300;
  const below = makeSticker('below', { stickerId: 'yes', x: 150, y: 200 });
  const above = makeSticker('above', { stickerId: 'yes', x: 200, y: 200 });

  it('returns the topmost sticker under the point', () => {
    expect(hitTestSticker({ x: 190, y: 200 }, [below, above], CANVAS_WIDTH)?.id).toBe('above');
    expect(hitTestSticker({ x: 100, y: 200 }, [below, above], CANVAS_WIDTH)?.id).toBe('below');
  });

  it('counts the selection padding as part of the sticker', () => {
    expect(hitTestSticker({ x: 86, y: 200 }, [below], CANVAS_WIDTH)?.id).toBe('below');
  });

  it('misses empty canvas, strokes and unknown stickers', () => {
    const unknown = makeSticker('gone', { stickerId: 'gone', x: 20, y: 20 });

    expect(hitTestSticker({ x: 20, y: 400 }, [below], CANVAS_WIDTH)).toBeNull();
    expect(hitTestSticker({ x: 20, y: 20 }, [makeStroke('s'), unknown], CANVAS_WIDTH)).toBeNull();
  });
});
