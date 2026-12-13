import { getSticker } from '@/constants/stickers';
import { StickerGraphic } from '@/features/editor/stickers';
import type { StickerElement } from '@/types/editor';
import { stickerRect } from '@/utils/geometry';

import type { ElementRendererProps } from './types';

/**
 * Draws a placed sticker centred on `(x, y)`. `rotation` is always 0 in Phase 1 and is not applied
 * yet. A sticker removed from the library draws nothing.
 */
export function StickerRenderer({ element, canvasSize }: ElementRendererProps<StickerElement>) {
  const sticker = getSticker(element.stickerId);
  if (!sticker) return null;

  return (
    <StickerGraphic sticker={sticker} rect={stickerRect(element, sticker, canvasSize.width)} />
  );
}
