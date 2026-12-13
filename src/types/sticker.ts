/** How a sticker asset is drawn: SVG via Skia's SVG renderer, PNG as an image. */
export type StickerFormat = 'svg' | 'png';

/** A sticker in the library (`constants/stickers.ts`). */
export type StickerDefinition = {
  id: string;
  /** Accessible name, e.g. "Great idea". */
  label: string;
  format: StickerFormat;
  /** Bundled asset, from `require('../assets/stickers/...')`. */
  source: number;
  /** Natural size (SVG viewBox or PNG pixels), used to keep the aspect ratio. */
  width: number;
  height: number;
};
