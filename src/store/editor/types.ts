import type { StateCreator } from 'zustand';

import type { CanvasElement, CanvasElementOfType, CanvasElementType, ToolId } from '@/types/editor';
import type { Photo } from '@/types/photo';

/** Fields of an element that can change after it is created. */
export type ElementPatch = {
  [K in CanvasElementType]: Partial<Omit<CanvasElementOfType<K>, 'id' | 'type' | 'createdAt'>>;
}[CanvasElementType];

export type DocumentState = {
  photo: Photo | null;
  /** Draw order: last is on top. */
  elements: CanvasElement[];
};

export type DocumentActions = {
  setPhoto: (photo: Photo) => void;
  /** Undoable: records history first. */
  addElement: (element: CanvasElement) => void;
  /** Not undoable on its own: call `pushHistory()` once at the start of a gesture. */
  updateElement: (id: string, patch: ElementPatch) => void;
  /** Undoable: records history first. Clears the selection if it was this element. */
  removeElement: (id: string) => void;
  /** Undoable: records history first. Does nothing if there are no elements. */
  clearElements: () => void;
};

export type ToolState = {
  activeTool: ToolId;
  color: string;
  strokeWidth: number;
};

export type ToolActions = {
  /** Switching tools clears the selection. */
  setTool: (tool: ToolId) => void;
  setColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
};

export type SelectionState = {
  selectedId: string | null;
};

export type SelectionActions = {
  select: (id: string) => void;
  clearSelection: () => void;
};

export type HistoryState = {
  /** Snapshots of `elements`, oldest first. */
  past: CanvasElement[][];
};

export type HistoryActions = {
  /** Saves the current elements so the next change can be undone. */
  pushHistory: () => void;
  /** Restores the last snapshot. Does nothing if there is none. */
  undo: () => void;
};

export type DocumentSlice = DocumentState & DocumentActions;
export type ToolSlice = ToolState & ToolActions;
export type SelectionSlice = SelectionState & SelectionActions;
export type HistorySlice = HistoryState & HistoryActions;

export type EditorState = DocumentState & ToolState & SelectionState & HistoryState;

export type EditorStore = DocumentSlice &
  ToolSlice &
  SelectionSlice &
  HistorySlice & {
    /** The only way to clear the editor: restores every slice to its initial state. */
    reset: () => void;
  };

/** A slice creator that can read and write the whole editor store, with devtools action names. */
export type EditorSliceCreator<T> = StateCreator<EditorStore, [['zustand/devtools', never]], [], T>;
