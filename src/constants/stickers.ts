import type { StickerDefinition } from '@/types/sticker';

/**
 * Sticker library, exported from Figma (Project Status Stickers) as SVG with outlined text and no
 * effects. `width`/`height` are each file's viewBox. Order is the order shown in the sticker sheet.
 *
 * To add a sticker: export it to `src/assets/stickers/`, then add an entry here.
 */
export const STICKERS: readonly StickerDefinition[] = [
  {
    id: 'great-idea',
    label: 'Great idea',
    format: 'svg',
    source: require('../assets/stickers/great-idea.svg'),
    width: 120,
    height: 126,
  },
  {
    id: 'super-star',
    label: 'Super star',
    format: 'svg',
    source: require('../assets/stickers/super-star.svg'),
    width: 120,
    height: 119,
  },
  {
    id: 'plus-one',
    label: 'Plus one',
    format: 'svg',
    source: require('../assets/stickers/plus-one.svg'),
    width: 120,
    height: 126,
  },
  {
    id: 'yes',
    label: 'Yes',
    format: 'svg',
    source: require('../assets/stickers/yes.svg'),
    width: 120,
    height: 69,
  },
  {
    id: 'yeah',
    label: 'Yeah',
    format: 'svg',
    source: require('../assets/stickers/yeah.svg'),
    width: 120,
    height: 128,
  },
  {
    id: 'wow',
    label: 'Wow',
    format: 'svg',
    source: require('../assets/stickers/wow.svg'),
    width: 120,
    height: 125,
  },
  {
    id: 'high-alert',
    label: 'High alert',
    format: 'svg',
    source: require('../assets/stickers/high-alert.svg'),
    width: 120,
    height: 154,
  },
  {
    id: 'thumb-down',
    label: 'Thumbs down',
    format: 'svg',
    source: require('../assets/stickers/thumb-down.svg'),
    width: 120,
    height: 117,
  },
];

const STICKERS_BY_ID: ReadonlyMap<string, StickerDefinition> = new Map(
  STICKERS.map((sticker) => [sticker.id, sticker]),
);

/** Looks up a sticker by id. `undefined` if it is no longer in the library. */
export function getSticker(id: string): StickerDefinition | undefined {
  return STICKERS_BY_ID.get(id);
}
