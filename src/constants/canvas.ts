/** Long edge, in pixels, that captured photos are resized to before editing (NFR-2). */
export const PHOTO_MAX_EDGE = 2048;

/** A newly placed sticker is this fraction of the canvas width (DESIGN.md §11). */
export const STICKER_DEFAULT_WIDTH_RATIO = 0.4;

/** Pinch limits for stickers, relative to their default placement size. */
export const STICKER_MIN_SCALE = 0.25;
export const STICKER_MAX_SCALE = 4;

/** Selection outline around the selected sticker (DESIGN.md §6.6). */
export const SELECTION_STROKE_WIDTH = 2;
export const SELECTION_DASH = [6, 4] as const;
export const SELECTION_PADDING = 6;

/** JPEG quality for the normalized photo (0–1). High, because it is the base for every edit. */
export const PHOTO_JPEG_QUALITY = 0.9;

/** Undo steps kept in memory. Older snapshots are dropped. */
export const MAX_HISTORY = 50;
