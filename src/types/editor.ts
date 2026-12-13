type BaseElement = {
  id: string;
  createdAt: number;
};

/** A freehand pen stroke. Stored as an SVG path string so the store stays serializable. */
export type StrokeElement = BaseElement & {
  type: 'stroke';
  /** SVG path data, converted to an SkPath at render time. */
  svgPath: string;
  color: string;
  width: number;
};

/** A sticker placed on the canvas. Position is the sticker centre in canvas coordinates. */
export type StickerElement = BaseElement & {
  type: 'sticker';
  /** Key into `constants/stickers.ts`. */
  stickerId: string;
  x: number;
  y: number;
  scale: number;
  /** Radians. Always 0 in Phase 1; rotation is planned for Phase 2. */
  rotation: number;
};

/** Everything drawn on top of the photo. Array order is draw order (last is on top). */
export type CanvasElement = StrokeElement | StickerElement;

export type CanvasElementType = CanvasElement['type'];

/** Narrows `CanvasElement` to the variant with the given `type`. */
export type CanvasElementOfType<T extends CanvasElementType> = Extract<CanvasElement, { type: T }>;

export type ToolId = 'pen' | 'sticker' | 'select';

export type Size = {
  width: number;
  height: number;
};

export type Point = {
  x: number;
  y: number;
};

export type Rect = Point & Size;
