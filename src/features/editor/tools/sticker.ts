import { useEditorStore } from '@/store/editor';
import type { Size, StickerElement } from '@/types/editor';
import { createId } from '@/utils/id';

/** A new sticker at the canvas centre at its default size (ARCHITECTURE.md §8 Sticker). */
export function buildSticker(stickerId: string, canvasSize: Size): StickerElement {
  return {
    id: createId(),
    type: 'sticker',
    createdAt: Date.now(),
    stickerId,
    x: canvasSize.width / 2,
    y: canvasSize.height / 2,
    scale: 1,
    rotation: 0,
  };
}

/**
 * Sticker sheet pick (DESIGN.md §6.4): adds the sticker at the canvas centre (one undo step), then
 * switches to the select tool with the new sticker selected so it can be moved straight away.
 */
export function placeSticker(stickerId: string, canvasSize: Size): StickerElement {
  const sticker = buildSticker(stickerId, canvasSize);
  const { addElement, setTool, select } = useEditorStore.getState();
  addElement(sticker);
  setTool('select'); // clears the selection, so select afterwards
  select(sticker.id);
  return sticker;
}
