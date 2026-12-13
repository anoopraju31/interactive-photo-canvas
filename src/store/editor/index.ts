import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { createDocumentSlice, initialDocumentState } from './document-slice';
import { createHistorySlice, initialHistoryState } from './history-slice';
import { createSelectionSlice, initialSelectionState } from './selection-slice';
import { createToolSlice, initialToolState } from './tool-slice';
import type { EditorState, EditorStore } from './types';

export const initialEditorState: EditorState = {
  ...initialDocumentState,
  ...initialToolState,
  ...initialSelectionState,
  ...initialHistoryState,
};

/**
 * The editor store, composed from slices (ARCHITECTURE.md §5).
 * Read with selectors: `useEditorStore((s) => s.color)`; use `useShallow` for several fields.
 * Devtools only connects when the Redux DevTools extension is available.
 */
export const useEditorStore = create<EditorStore>()(
  devtools(
    (...a) => ({
      ...createDocumentSlice(...a),
      ...createToolSlice(...a),
      ...createSelectionSlice(...a),
      ...createHistorySlice(...a),
      reset: () => a[0](initialEditorState, false, 'editor/reset'),
    }),
    { name: 'editor', enabled: __DEV__ },
  ),
);

export type { EditorState, EditorStore, ElementPatch } from './types';
