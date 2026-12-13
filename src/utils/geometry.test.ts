import {
  canvasToPhoto,
  clamp,
  fitContain,
  photoScale,
  photoToCanvas,
  rectCenter,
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
