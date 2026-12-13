import type { StickerElement, StrokeElement } from '@/types/editor';

import { initialEditorState, useEditorStore } from './index';

/** Restores the store between tests (actions are kept). */
export function resetEditorStore() {
  useEditorStore.setState(initialEditorState);
}

export function makeStroke(id: string, overrides: Partial<StrokeElement> = {}): StrokeElement {
  return {
    id,
    type: 'stroke',
    createdAt: 0,
    svgPath: 'M0 0 L10 10',
    color: '#FFFFFF',
    width: 8,
    ...overrides,
  };
}

export function makeSticker(id: string, overrides: Partial<StickerElement> = {}): StickerElement {
  return {
    id,
    type: 'sticker',
    createdAt: 0,
    stickerId: 'great-idea',
    x: 100,
    y: 100,
    scale: 1,
    rotation: 0,
    ...overrides,
  };
}
