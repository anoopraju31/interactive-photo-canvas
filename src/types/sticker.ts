/** A sticker in the library (`constants/stickers.ts`). */
export type StickerDefinition = {
  id: string;
  /** Accessible name, e.g. "Done". */
  label: string;
  /** Bundled asset, from `require('@/assets/stickers/...')`. */
  source: number;
  /** Natural size of the asset in pixels, used to keep the aspect ratio. */
  width: number;
  height: number;
};
