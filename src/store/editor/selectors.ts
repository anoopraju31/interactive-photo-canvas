import type { CanvasElement } from '@/types/editor';

import type { EditorStore } from './types';

export const selectCanUndo = (s: EditorStore): boolean => s.past.length > 0;

/** True when there is something to lose: used by the discard and unsaved-changes guards. */
export const selectHasEdits = (s: EditorStore): boolean => s.elements.length > 0;

export const selectSelectedElement = (s: EditorStore): CanvasElement | undefined =>
  s.selectedId === null ? undefined : s.elements.find((el) => el.id === s.selectedId);
