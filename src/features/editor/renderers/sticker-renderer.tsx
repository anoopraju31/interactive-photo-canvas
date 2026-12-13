import { SELECTION_PADDING } from '@/constants/canvas';
import { getSticker } from '@/constants/stickers';
import { StickerGraphic } from '@/features/editor/stickers';
import type { StickerElement } from '@/types/editor';
import { padRect, stickerRect } from '@/utils/geometry';

import { SelectionOutline, selectionRRect } from './selection-outline';
import type { ElementRendererProps } from './types';

/**
 * Draws a placed sticker centred on `(x, y)`, with the selection outline when selected.
 * `rotation` is always 0 in Phase 1 and is not applied yet. A sticker removed from the library
 * draws nothing.
 */
export function StickerRenderer({
  element,
  isSelected,
  canvasSize,
}: ElementRendererProps<StickerElement>) {
  const sticker = getSticker(element.stickerId);
  if (!sticker) return null;

  const rect = stickerRect(element, sticker, canvasSize.width);
  return (
    <>
      <StickerGraphic sticker={sticker} rect={rect} />
      {isSelected ? (
        <SelectionOutline rrect={selectionRRect(padRect(rect, SELECTION_PADDING))} />
      ) : null}
    </>
  );
}
