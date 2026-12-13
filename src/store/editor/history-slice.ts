import { MAX_HISTORY } from '@/constants/canvas';

import type { EditorSliceCreator, HistorySlice, HistoryState } from './types';

export const initialHistoryState: HistoryState = {
  past: [],
};

/**
 * Snapshot-based undo. `elements` is never mutated in place, so a snapshot is just the current
 * array reference. Redo (Phase 2) adds a `future` stack here.
 */
export const createHistorySlice: EditorSliceCreator<HistorySlice> = (set, get) => ({
  ...initialHistoryState,

  pushHistory: () =>
    set((s) => ({ past: [...s.past, s.elements].slice(-MAX_HISTORY) }), undefined, 'history/push'),

  undo: () => {
    const { past, selectedId } = get();
    const previous = past.at(-1);
    if (!previous) return;

    set(
      {
        elements: previous,
        past: past.slice(0, -1),
        // Drop the selection if the selected element no longer exists.
        selectedId: previous.some((el) => el.id === selectedId) ? selectedId : null,
      },
      undefined,
      'history/undo',
    );
  },
});
