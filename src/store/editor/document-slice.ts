import type { CanvasElement } from '@/types/editor';

import type { DocumentSlice, DocumentState, EditorSliceCreator } from './types';

export const initialDocumentState: DocumentState = {
  photo: null,
  elements: [],
};

export const createDocumentSlice: EditorSliceCreator<DocumentSlice> = (set, get) => ({
  ...initialDocumentState,

  setPhoto: (photo) => set({ photo }, undefined, 'document/setPhoto'),

  addElement: (element) => {
    get().pushHistory();
    set((s) => ({ elements: [...s.elements, element] }), undefined, 'document/addElement');
  },

  updateElement: (id, patch) =>
    set(
      (s) => ({
        elements: s.elements.map((el) =>
          el.id === id ? ({ ...el, ...patch } as CanvasElement) : el,
        ),
      }),
      undefined,
      'document/updateElement',
    ),

  removeElement: (id) => {
    if (!get().elements.some((el) => el.id === id)) return;
    get().pushHistory();
    set(
      (s) => ({
        elements: s.elements.filter((el) => el.id !== id),
        selectedId: s.selectedId === id ? null : s.selectedId,
      }),
      undefined,
      'document/removeElement',
    );
  },

  clearElements: () => {
    if (get().elements.length === 0) return;
    get().pushHistory();
    set({ elements: [], selectedId: null }, undefined, 'document/clearElements');
  },
});
