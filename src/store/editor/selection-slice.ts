import type { EditorSliceCreator, SelectionSlice, SelectionState } from './types';

export const initialSelectionState: SelectionState = {
  selectedId: null,
};

export const createSelectionSlice: EditorSliceCreator<SelectionSlice> = (set, get) => ({
  ...initialSelectionState,

  select: (id) => {
    if (!get().elements.some((el) => el.id === id)) return;
    set({ selectedId: id }, undefined, 'selection/select');
  },
  clearSelection: () => set({ selectedId: null }, undefined, 'selection/clearSelection'),
});
